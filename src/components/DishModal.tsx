import { X, Star, Clock, Users, Check, MessageCircle, Calendar } from 'lucide-react';
import { useEffect } from 'react';
import type { Dish } from '../data/menuData';
import { getWhatsAppAppUrl, openWhatsAppDirect } from '../utils/deepLinks';

interface DishModalProps {
  dish: Dish | null;
  onClose: () => void;
  onReserve: (dishName: string) => void;
}

export function DishModal({ dish, onClose, onReserve }: DishModalProps) {
  useEffect(() => {
    if (!dish) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const whatsappMessage = `Olá Restaurante Lagoa Azul! Gostaria de pedir o prato: ${dish.name} (${dish.price}).`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_24px_60px_rgba(0,0,0,0.16)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do prato"
          className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#EEEEEE] text-[#1A1A1A] hover:bg-[#F8F8F8] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/10] w-full bg-[#F8F8F8] overflow-hidden">
          <img
            src={dish.image}
            alt={dish.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="p-6 sm:p-8 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
              {dish.category}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] tabular-nums">
              {dish.price}
            </span>
          </div>

          <h3 id="dish-modal-title" className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
            {dish.name}
          </h3>

          <div className="flex flex-wrap items-center gap-4 mt-2.5 text-base text-[#4A4A4A]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1A1A1A] tabular-nums">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              {dish.rating.toFixed(1)}
              <span className="font-normal text-[#4A4A4A]">({dish.reviews} avaliações)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#FF5500]" />
              {dish.serves}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FF5500]" />
              {dish.prepTime}
            </span>
          </div>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#333333]">
            {dish.description}
          </p>

          <div className="mt-5 pt-4 border-t border-[#EEEEEE]">
            <div className="text-sm font-bold uppercase tracking-wider text-[#4A4A4A] mb-2.5">
              Acompanhamentos incluídos
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dish.accompaniments.map((item) => (
                <li key={item} className="flex items-center gap-2 text-base text-[#333333]">
                  <span className="w-5 h-5 rounded-full bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              href={getWhatsAppAppUrl(whatsappMessage)}
              onClick={(e) => {
                e.preventDefault();
                openWhatsAppDirect(whatsappMessage);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-bold text-base transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-5 h-5" />
              Pedir pelo WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onReserve(dish.name);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#FFF1E6] border border-[#DDDDDD] hover:border-[#FF5500]/50 text-[#1A1A1A] font-bold text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-5 h-5 text-[#FF5500]" />
              Reservar Mesa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
