import { useState, useEffect, type FormEvent } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Phone,
  MessageCircle,
  CheckCircle2,
  MapPin,
  UtensilsCrossed,
  Instagram,
} from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurant';
import {
  openWhatsAppDirect,
  getWhatsAppAppUrl,
  openInstagramDirect,
} from '../utils/deepLinks';
import { DISHES } from '../data/menuData';
import { SectionDividerTitle } from './SectionDividerTitle';
import { LiveLocationMap } from './LiveLocationMap';

interface BookingPageProps {
  preselectedDish?: string;
  onNavigateToHours: () => void;
}

export function BookingPage({
  preselectedDish,
  onNavigateToHours,
}: BookingPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('13:00');
  const [guests, setGuests] = useState('2');
  const [seatingArea, setSeatingArea] = useState('Esplanada à Beira da Lagoa');
  const [dishPreference, setDishPreference] = useState(preselectedDish || '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedDish) {
      setDishPreference(preselectedDish);
    }
  }, [preselectedDish]);

  const minDate = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date) {
      setError('Por favor, preencha o seu nome, telefone e a data do agendamento.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setError('Por favor, informe um número de telefone válido com DDD.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const bookingWhatsappSummary = [
    `Olá ${RESTAURANT_CONFIG.name}! Gostaria de confirmar um agendamento:`,
    `• Nome: ${name || 'Cliente'}`,
    `• Telefone: ${phone || '-'}`,
    `• Data: ${date || '-'} às ${time}`,
    `• Pessoas: ${guests}`,
    `• Preferência: ${seatingArea}`,
    dishPreference ? `• Prato desejado: ${dishPreference}` : '',
    notes ? `• Observações: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <>
      {/* Cabeçalho da Página de Agendamento */}
      <section className="bg-white border-b border-[#EEEEEE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span aria-hidden="true" className="w-8 h-[2px] bg-[#FF5500]" />
              <span className="text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] text-[#FF5500]">
                RESERVAS & ATENDIMENTO DIRETO
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
              Agendamento de{' '}
              <span className="text-[#FF5500]">Mesas e Visitas</span>
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-[#333333] max-w-2xl leading-relaxed">
              Garanta o seu lugar à beira da lagoa, ligue diretamente para o nosso
              atendimento ou acompanhe a localização em tempo real no Google Maps.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <a
              href={RESTAURANT_CONFIG.telHref}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-base shadow-[0_8px_22px_rgba(255,85,0,0.3)] transition-colors whitespace-nowrap"
            >
              <Phone className="w-5 h-5" />
              <span>Ligar para Atendimento</span>
            </a>

            <button
              type="button"
              onClick={onNavigateToHours}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white hover:bg-[#FFF1E6] border border-[#E2E2E2] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-5 h-5 text-[#FF5500]" />
              <span>Ver Horários</span>
            </button>
          </div>
        </div>
      </section>

      {/* Formulário de Agendamento + Cartão de Chamada Direta */}
      <section className="bg-[#F8F8F8] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#EEEEEE]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Formulário Principal */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_8px_28px_rgba(0,0,0,0.05)] p-6 sm:p-10">
            {submitted ? (
              <div className="text-center py-6 space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#E6FAFF] text-[#0099C2] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-3xl font-extrabold text-[#1A1A1A]">
                  Agendamento Registrado!
                </h2>
                <p className="text-lg text-[#333333] leading-relaxed max-w-lg mx-auto">
                  Obrigado, <strong className="text-[#1A1A1A]">{name}</strong>. A sua
                  solicitação para <strong className="text-[#1A1A1A]">{guests}</strong> no
                  dia <strong className="text-[#1A1A1A]">{date}</strong> às{' '}
                  <strong className="text-[#1A1A1A]">{time}</strong> ({seatingArea}) foi
                  preparada.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={getWhatsAppAppUrl(bookingWhatsappSummary)}
                    onClick={(e) => {
                      e.preventDefault();
                      openWhatsAppDirect(bookingWhatsappSummary);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Enviar Confirmação no WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white hover:bg-[#F8F8F8] border border-[#DDDDDD] text-[#1A1A1A] font-bold text-base cursor-pointer"
                  >
                    Novo Agendamento
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <span className="text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
                    Preencha os Dados
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1">
                    Reserve a Sua Mesa
                  </h2>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-[#FFF1E6] border border-[#FF5500]/40 text-base font-semibold text-[#1A1A1A]">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: João Silva"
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-bold text-[#1A1A1A] mb-1.5">
                      <Calendar className="w-4 h-4 text-[#FF5500]" />
                      Data
                    </label>
                    <input
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-bold text-[#1A1A1A] mb-1.5">
                      <Clock className="w-4 h-4 text-[#FF5500]" />
                      Horário
                    </label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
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
                    <label className="flex items-center gap-1.5 text-sm font-bold text-[#1A1A1A] mb-1.5">
                      <Users className="w-4 h-4 text-[#FF5500]" />
                      Pessoas
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                    >
                      <option value="1 pessoa">1 pessoa</option>
                      <option value="2 pessoas">2 pessoas</option>
                      <option value="4 pessoas">4 pessoas</option>
                      <option value="6 pessoas">6 pessoas</option>
                      <option value="8+ pessoas">8+ pessoas</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                      Ambiente Preferido
                    </label>
                    <select
                      value={seatingArea}
                      onChange={(e) => setSeatingArea(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                    >
                      <option value="Esplanada à Beira da Lagoa">
                        Esplanada à Beira da Lagoa
                      </option>
                      <option value="Salão Coberto">Salão Coberto</option>
                      <option value="Mesa para Família">Mesa para Família</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-bold text-[#1A1A1A] mb-1.5">
                      <UtensilsCrossed className="w-4 h-4 text-[#FF5500]" />
                      Prato Desejado (opcional)
                    </label>
                    <select
                      value={dishPreference}
                      onChange={(e) => setDishPreference(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                    >
                      <option value="">Escolher na hora</option>
                      {DISHES.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name} ({d.price})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                    Observações (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Aniversário, cadeirinha para criança, chegada à Costa da Lagoa..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF] resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-4 px-7 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer"
                  >
                    Confirmar Agendamento
                  </button>
                  <a
                    href={RESTAURANT_CONFIG.telHref}
                    className="inline-flex items-center justify-center gap-2 py-4 px-7 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-base transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-5 h-5" />
                    <span>Ligar Agora</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Cartão Lateral de Atendimento Telefónico & Informações */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-[#FF5500]/35 shadow-[0_8px_28px_rgba(0,0,0,0.05)] p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
                <Phone className="w-4 h-4" />
                <span>ATENDIMENTO POR LIGAÇÃO</span>
              </div>
              <h3 className="text-2xl font-extrabold text-[#1A1A1A] mt-1">
                Prefere falar diretamente com a nossa equipa?
              </h3>
              <p className="mt-2.5 text-base text-[#4A4A4A] leading-relaxed">
                Ligue com um toque para confirmar disponibilidade de mesas no momento,
                reservas para grupos ou informações de acesso na Costa da Lagoa.
              </p>

              <a
                href={RESTAURANT_CONFIG.telHref}
                className="mt-5 w-full inline-flex items-center justify-center gap-3 px-6 py-4 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-lg shadow-[0_8px_24px_rgba(255,85,0,0.28)] transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span>Ligar: {RESTAURANT_CONFIG.phoneDisplay}</span>
              </a>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={getWhatsAppAppUrl('Quero fazer um pedido')}
                  onClick={(e) => {
                    e.preventDefault();
                    openWhatsAppDirect('Quero fazer um pedido');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#F8F8F8] hover:bg-[#E6FAFF] border border-[#E5E5E5] text-[#1A1A1A] font-bold text-sm sm:text-base transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                  <span>App WhatsApp</span>
                </a>

                <a
                  href={RESTAURANT_CONFIG.instagramAppUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    openInstagramDirect();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#F8F8F8] hover:bg-[#FFF1E6] border border-[#E5E5E5] text-[#1A1A1A] font-bold text-sm sm:text-base transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#FF5500]" />
                  <span>App Instagram</span>
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_22px_rgba(0,0,0,0.04)] p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="text-lg font-extrabold text-[#1A1A1A]">
                    Localização Exata
                  </h4>
                  <p className="text-base text-[#4A4A4A] mt-0.5">
                    {RESTAURANT_CONFIG.streetAddress}
                  </p>
                  <p className="text-sm text-[#4A4A4A] mt-0.5 font-medium">
                    {RESTAURANT_CONFIG.plusCode}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-3 border-t border-[#EEEEEE]">
                <span className="w-10 h-10 rounded-xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="text-lg font-extrabold text-[#1A1A1A]">
                    Horário de Funcionamento
                  </h4>
                  <p className="text-base text-[#4A4A4A] mt-0.5">
                    {RESTAURANT_CONFIG.hoursSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Secção de Localização em Tempo Real no Google Maps */}
      <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <SectionDividerTitle
            title="Localização em Tempo Real"
            subtitle="Encontre o Restaurante Lagoa Azul no mapa interativo e ative o seu GPS para visualizar distância e rota"
          />

          <LiveLocationMap />
        </div>
      </section>
    </>
  );
}
