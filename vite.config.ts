import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const mapsApiKey =
    env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    env.GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  return {
    base: './',
    define: {
      'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(mapsApiKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and builds ONE single self-contained HTML file in site-html/index.html for one-click GitHub upload
      {
        name: 'copy-unbundled-src-assets-and-export-single-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const distAssetsDir = path.resolve(distDir, 'assets');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distSrcAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distSrcAssets, { recursive: true, force: true });
          }

          // Remove heavy unreferenced raw screenshot directories from dist
          const unusedRawDirs = [
            path.resolve(distDir, 'assets/aistudio'),
            path.resolve(distDir, 'assets/real'),
          ];
          for (const dir of unusedRawDirs) {
            if (fs.existsSync(dir)) {
              fs.rmSync(dir, { recursive: true, force: true });
            }
          }

          // Build a single 100% self-contained HTML document in site-html/index.html (CSS + JS + all images inlined)
          const siteHtmlDir = path.resolve(rootDir, 'site-html');
          const distIndexHtmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(distIndexHtmlPath) || !fs.existsSync(distAssetsDir)) {
            return;
          }

          let html = fs.readFileSync(distIndexHtmlPath, 'utf8');

          // Remove external image preload tag since all images are embedded inside the single HTML file
          html = html.replace(/<link[^>]+rel=["']preload["'][^>]+as=["']image["'][^>]*>\s*/gi, '');

          // Inline all built CSS files
          const cssFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.css'));
          for (const cssFile of cssFiles) {
            const cssRaw = fs.readFileSync(path.resolve(distAssetsDir, cssFile), 'utf8');
            const safeCss = cssRaw.replace(/<\/style/gi, '<\\/style');
            const escapedName = cssFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const linkRegex = new RegExp(`<link[^>]+href=["'][^"']*${escapedName}["'][^>]*>`, 'i');
            html = html.replace(linkRegex, () => `<style>${safeCss}</style>`);
          }

          // Inline all built JS files and embed every referenced ./assets/fast/... image as base64 Data URI
          const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
          const inlinedScripts: string[] = [];

          for (const jsFile of jsFiles) {
            let jsRaw = fs.readFileSync(path.resolve(distAssetsDir, jsFile), 'utf8');

            // Replace every ./assets/fast/... image path with an embedded data:image/...;base64 URI
            const imageMatches = new Set(jsRaw.match(/\.\/assets\/fast\/[^'"`\s)]+/g) ?? []);
            for (const relRef of imageMatches) {
              const cleanRel = relRef.replace(/^\.\//, '');
              const absImgPath = path.resolve(rootDir, 'public', cleanRel);
              if (fs.existsSync(absImgPath)) {
                const ext = path.extname(absImgPath).toLowerCase();
                const mime =
                  ext === '.webp'
                    ? 'image/webp'
                    : ext === '.png'
                      ? 'image/png'
                      : ext === '.svg'
                        ? 'image/svg+xml'
                        : 'image/jpeg';
                const b64 = fs.readFileSync(absImgPath).toString('base64');
                const dataUri = `data:${mime};base64,${b64}`;
                jsRaw = jsRaw.split(relRef).join(dataUri);
              }
            }

            const safeJs = jsRaw.replace(/<\/script/gi, '<\\/script');
            const escapedName = jsFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const scriptTagRegex = new RegExp(
              `<script[^>]+src=["'][^"']*${escapedName}["'][^>]*>\\s*</script>\\s*`,
              'i'
            );
            html = html.replace(scriptTagRegex, '');
            inlinedScripts.push(`<script type="module">${safeJs}</script>`);
          }

          // Place self-contained module script cleanly right before </body>
          html = html.replace(/<\/body>/i, () => `${inlinedScripts.join('\n')}\n  </body>`);

          fs.rmSync(siteHtmlDir, { recursive: true, force: true });
          fs.mkdirSync(siteHtmlDir, { recursive: true });
          fs.writeFileSync(path.resolve(siteHtmlDir, 'index.html'), html, 'utf8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
