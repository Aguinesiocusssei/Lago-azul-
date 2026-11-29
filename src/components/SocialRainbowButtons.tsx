import { motion } from 'motion/react';
import { RESTAURANT_CONFIG } from '../config/restaurant';
import {
  getWhatsAppAppUrl,
  openInstagramDirect,
  openWhatsAppDirect,
} from '../utils/deepLinks';

interface SocialRainbowButtonsProps {
  onOpenReservation?: () => void;
}

export function SocialRainbowButtons({ onOpenReservation: _onOpenReservation }: SocialRainbowButtonsProps) {
  return (
    <section
      aria-label="Canais de atendimento e redes sociais"
      className="bg-white py-12 px-4 sm:px-6 border-t border-[#EEEEEE]"
    >
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
        {/* WhatsApp Rainbow Animated Button (apenas o ícone 3D interior substituído, arco-íris intacto) */}
        <motion.a
          href={getWhatsAppAppUrl('Quero fazer um pedido')}
          onClick={(e) => {
            e.preventDefault();
            openWhatsAppDirect('Quero fazer um pedido');
          }}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="group relative w-full sm:w-auto min-w-[300px] md:min-w-[340px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00CFFF]"
        >
          {/* Soft Outer Rainbow Glow */}
          <div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full overflow-hidden opacity-55 blur-md group-hover:opacity-85 transition-opacity duration-300 pointer-events-none"
          >
            <div className="rainbow-border-spinner" />
          </div>

          {/* Rotating Rainbow Border Frame */}
          <div className="relative rounded-full p-[3px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div aria-hidden="true" className="rainbow-border-spinner" />

            {/* Pure White Button Surface */}
            <div className="relative flex items-center gap-3.5 sm:gap-4 bg-white hover:bg-[#F8FEFF] rounded-full px-5 sm:px-7 py-3.5 transition-colors duration-200">
              <span className="flex items-center justify-center w-12 h-12 rounded-full overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-200">
                <img
                  src="./assets/fast/icons/whatsapp_icon.webp"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] leading-tight">
                Fale conosco
              </span>
            </div>
          </div>
        </motion.a>

        {/* Vertical Divider on Desktop */}
        <div
          aria-hidden="true"
          className="hidden md:block w-px h-14 bg-[#E5E5E5] shrink-0"
        />

        {/* Instagram Rainbow Animated Button (apenas o ícone 3D interior substituído, arco-íris intacto) */}
        <motion.a
          href={RESTAURANT_CONFIG.instagramAppUrl}
          onClick={(e) => {
            e.preventDefault();
            openInstagramDirect();
          }}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="group relative w-full sm:w-auto min-w-[290px] md:min-w-[330px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00CFFF]"
        >
          {/* Soft Outer Rainbow Glow */}
          <div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full overflow-hidden opacity-55 blur-md group-hover:opacity-85 transition-opacity duration-300 pointer-events-none"
          >
            <div className="rainbow-border-spinner" />
          </div>

          {/* Rotating Rainbow Border Frame */}
          <div className="relative rounded-full p-[3px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div aria-hidden="true" className="rainbow-border-spinner" />

            {/* Pure White Button Surface */}
            <div className="relative flex items-center gap-3.5 sm:gap-4 bg-white hover:bg-[#FFF8F2] rounded-full px-5 sm:px-7 py-3.5 transition-colors duration-200">
              <span className="flex items-center justify-center w-12 h-12 rounded-xl overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-200">
                <img
                  src="./assets/fast/icons/instagram_icon.webp"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="text-[17px] sm:text-xl font-extrabold text-[#1A1A1A] leading-tight break-all sm:break-normal">
                {RESTAURANT_CONFIG.instagramDisplay}
              </span>
            </div>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
