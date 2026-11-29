import { RESTAURANT_CONFIG } from '../config/restaurant';

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function triggerAnchorNavigation(url: string, newTab: boolean): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = url;
  if (newTab) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getWhatsAppWebUrl(
  message: string = RESTAURANT_CONFIG.defaultWhatsappMessage
): string {
  return `https://wa.me/${RESTAURANT_CONFIG.phoneDigits}?text=${encodeURIComponent(message)}`;
}

export function getWhatsAppAppUrl(
  message: string = RESTAURANT_CONFIG.defaultWhatsappMessage
): string {
  return `whatsapp://send?phone=${RESTAURANT_CONFIG.phoneDigits}&text=${encodeURIComponent(message)}`;
}

/**
 * Abre diretamente o aplicativo do WhatsApp com a mensagem automática pronta a enviar,
 * sem redirecionar para o navegador web.
 */
export function openWhatsAppDirect(
  message: string = RESTAURANT_CONFIG.defaultWhatsappMessage
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  triggerAnchorNavigation(getWhatsAppAppUrl(message), false);
}

/**
 * Abre diretamente a conta no aplicativo do Instagram (no telemóvel) para o cliente seguir imediatamente,
 * mantendo o perfil oficial no navegador em computadores sem app instalado.
 */
export function openInstagramDirect(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (isMobileDevice()) {
    triggerAnchorNavigation(RESTAURANT_CONFIG.instagramAppUrl, false);
    return;
  }

  triggerAnchorNavigation(RESTAURANT_CONFIG.instagramWebUrl, true);
}
