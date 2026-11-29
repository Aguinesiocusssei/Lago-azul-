import { useState, useEffect, type FormEvent } from 'react';
import { X, CheckCircle2, Calendar, Users, Clock, Phone, MessageCircle } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurant';
import { getWhatsAppAppUrl, openWhatsAppDirect } from '../utils/deepLinks';

interface ReservationModalProps {
  isOpen: boolean;
  preselectedDish?: string;
  onClose: () => void;
}

export function ReservationModal({
  isOpen,
  preselectedDish,
  onClose,
}: ReservationModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('13:00');
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const minDate = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (preselectedDish) {
      setNotes(`Preferência de prato: ${preselectedDish}`);
    }
  }, [preselectedDish]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date) {
      setError('Por favor, preencha o seu nome, telefone e data da reserva.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setError('Por favor, indique um número de telefone válido com DDD.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  const whatsappSummary = `Olá ${RESTAURANT_CONFIG.name}! Reserva para ${name} (${phone}), ${guests} pessoas no dia ${date} às ${time}.${
    notes ? ` Obs: ${notes}` : ''
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-modal-title"
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_24px_60px_rgba(0,0,0,0.16)] p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Fechar formulário de reserva"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border border-[#EEEEEE] text-[#1A1A1A] hover:bg-[#F8F8F8] flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#E6FAFF] text-[#0099C2] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
              Reserva Confirmada!
            </h3>
            <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
              Obrigado, <strong className="text-[#1A1A1A]">{name}</strong>. A sua mesa para{' '}
              <strong className="text-[#1A1A1A]">{guests} pessoas</strong> no dia{' '}
              <strong className="text-[#1A1A1A]">{date}</strong> às{' '}
              <strong className="text-[#1A1A1A]">{time}</strong> está pré-reservada no Lagoa Azul Restaurante.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={getWhatsAppAppUrl(whatsappSummary)}
                onClick={(e) => {
                  e.preventDefault();
                  openWhatsAppDirect(whatsappSummary);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Enviar no WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white hover:bg-[#F8F8F8] border border-[#DDDDDD] text-[#1A1A1A] font-bold text-base transition-colors cursor-pointer"
              >
                Voltar ao Restaurante
              </button>
            </div>
          </div>
        ) : (
          <>
            <span className="text-sm font-extrabold uppercase tracking-widest text-[#FF5500]">
              Restaurante Lagoa Azul
            </span>
            <h3
              id="reservation-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1"
            >
              Faça já a sua Reserva
            </h3>
            <p className="text-base text-[#4A4A4A] mt-1">
              Garanta a sua mesa na esplanada ou com vista para a lagoa.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-[#FFF1E6] border border-[#FF5500]/40 text-base font-medium text-[#1A1A1A]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Maria Fernandes"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(48) 3335-3009"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="flex items-center gap-1 text-sm font-bold text-[#1A1A1A] mb-1.5">
                    <Calendar className="w-4 h-4 text-[#FF5500]" />
                    Data
                  </label>
                  <input
                    type="date"
                    min={minDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-sm font-bold text-[#1A1A1A] mb-1.5">
                    <Clock className="w-4 h-4 text-[#FF5500]" />
                    Horário
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                  >
                    <option value="09:30">09:30</option>
                    <option value="11:00">11:00</option>
                    <option value="12:00">12:00</option>
                    <option value="13:00">13:00</option>
                    <option value="14:30">14:30</option>
                    <option value="16:00">16:00</option>
                    <option value="17:30">17:30</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1 text-sm font-bold text-[#1A1A1A] mb-1.5">
                    <Users className="w-4 h-4 text-[#FF5500]" />
                    Pessoas
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                  >
                    <option value="1">1 pessoa</option>
                    <option value="2">2 pessoas</option>
                    <option value="4">4 pessoas</option>
                    <option value="6">6 pessoas</option>
                    <option value="8+">8+ pessoas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                  Observações (opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mesa na esplanada, aniversário, prato especial..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF] resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer"
                >
                  Confirmar Reserva
                </button>
                <a
                  href={RESTAURANT_CONFIG.telHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-base transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  <span>Ligar</span>
                </a>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
