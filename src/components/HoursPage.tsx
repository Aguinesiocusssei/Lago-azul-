import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  Phone,
  Calendar,
  MapPin,
  CheckCircle2,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  WEEKLY_SCHEDULE,
  SERVICE_PERIODS,
} from '../config/restaurant';
import { openWhatsAppDirect, getWhatsAppAppUrl } from '../utils/deepLinks';
import { SectionDividerTitle } from './SectionDividerTitle';

interface HoursPageProps {
  onNavigateToBooking: () => void;
}

function getCurrentDayAndStatusInBrazil(): { dayName: string; isCurrentlyOpen: boolean } {
  try {
    const now = new Date();
    const weekdayFmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'long',
    });
    const hourFmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const rawDay = weekdayFmt.format(now).toLowerCase();
    const [hh, mm] = hourFmt.format(now).split(':').map(Number);
    const totalMinutes = (hh || 0) * 60 + (mm || 0);

    // Conforme Google Maps: Domingo a Sábado, aberto das 09:00 às 18:30
    const isCurrentlyOpen = totalMinutes >= 9 * 60 && totalMinutes < 18 * 60 + 30;

    return { dayName: rawDay, isCurrentlyOpen };
  } catch {
    return { dayName: '', isCurrentlyOpen: true };
  }
}

export function HoursPage({ onNavigateToBooking }: HoursPageProps) {
  const { dayName, isCurrentlyOpen } = useMemo(() => getCurrentDayAndStatusInBrazil(), []);

  return (
    <>
      {/* Hero / Cabeçalho da Página de Horários */}
      <section className="bg-white border-b border-[#EEEEEE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span aria-hidden="true" className="w-8 h-[2px] bg-[#FF5500]" />
              <span className="text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] text-[#FF5500]">
                FUNCIONAMENTO OFICIAL · GOOGLE MAPS
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
              Horários de{' '}
              <span className="text-[#FF5500]">Atendimento</span>
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-[#333333] max-w-2xl leading-relaxed">
              Receitas caseiras de frutos do mar, além de cervejas, em espaço familiar e
              rústico na {RESTAURANT_CONFIG.streetAddress}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <a
              href={RESTAURANT_CONFIG.telHref}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-base shadow-[0_8px_22px_rgba(255,85,0,0.28)] transition-colors whitespace-nowrap"
            >
              <Phone className="w-5 h-5" />
              <span>Ligar: {RESTAURANT_CONFIG.phoneDisplay}</span>
            </a>

            <button
              type="button"
              onClick={onNavigateToBooking}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-5 h-5" />
              <span>Agendar Mesa</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tabela Semanal Organizada */}
      <section className="bg-[#F8F8F8] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#EEEEEE]">
        <div className="max-w-5xl mx-auto">
          <SectionDividerTitle
            title="Horários da Semana"
            subtitle="Aberto todos os dias (Domingo a Sábado) · 09:00–18:30"
          />

          {/* Estado Atual + Resumo */}
          <div className="mb-8 bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.04)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </span>
              <div>
                <div className="text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
                  Horário de Funcionamento
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-0.5">
                  {RESTAURANT_CONFIG.hoursSummary}
                </div>
                <p className="text-base text-[#4A4A4A] mt-1">
                  {RESTAURANT_CONFIG.streetAddress} · {RESTAURANT_CONFIG.plusCode}
                </p>
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-base font-extrabold shrink-0 self-start sm:self-center border ${
                isCurrentlyOpen
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
              }`}
            >
              <Clock
                className={`w-5 h-5 ${isCurrentlyOpen ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}
              />
              <span>
                {isCurrentlyOpen
                  ? 'Aberto · Fecha às 18:30'
                  : 'Fechado · Abre às 09:00'}
              </span>
            </div>
          </div>

          {/* Lista dos 7 dias da semana (conforme Google Maps) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_8px_28px_rgba(0,0,0,0.05)] overflow-hidden"
          >
            <ul className="divide-y divide-[#EEEEEE]">
              {WEEKLY_SCHEDULE.map((item) => {
                const isToday =
                  dayName.length > 0 && item.day.toLowerCase().startsWith(dayName.split('-')[0]);
                return (
                  <li
                    key={item.day}
                    className={`px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isToday ? 'bg-[#FFF1E6]/75' : 'hover:bg-[#F8F8F8]/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A]">
                          {item.day}
                        </span>
                        {isToday && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FF5500] text-white text-xs font-extrabold uppercase tracking-wider">
                            Hoje
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sm:text-right pl-8 sm:pl-0">
                      <span className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#FF5500]">
                        {item.hours}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* Períodos de Serviço */}
      <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <SectionDividerTitle
            title="Atendimento Diário (09:00–18:30)"
            subtitle="Todos os dias da semana à beira da Lagoa da Conceição"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICE_PERIODS.map((period, idx) => (
              <motion.div
                key={period.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.04)] hover:border-[#FF5500]/50 p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
                    <Sparkles className="w-4 h-4" />
                    <span>{period.time}</span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#1A1A1A] mt-2">
                    {period.title}
                  </h3>
                  <p className="mt-3 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
                    {period.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EEEEEE]">
                  <button
                    type="button"
                    onClick={onNavigateToBooking}
                    className="text-base font-extrabold text-[#FF5500] hover:text-[#E64A00] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Reservar mesa →</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bloco de Acesso Rápido */}
          <div className="mt-12 bg-[#FFF1E6] border border-[#FF5500]/30 rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
                <MapPin className="w-4 h-4" />
                <span>{RESTAURANT_CONFIG.plusCode}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1">
                {RESTAURANT_CONFIG.streetAddress}
              </h3>
              <p className="mt-2 text-base sm:text-lg text-[#333333]">
                Ligue diretamente para o número oficial ({RESTAURANT_CONFIG.phoneDisplay}) ou
                envie mensagem direto no app WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <a
                href={RESTAURANT_CONFIG.telHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-base transition-colors whitespace-nowrap"
              >
                <Phone className="w-5 h-5" />
                <span>Ligar Agora</span>
              </a>
              <a
                href={getWhatsAppAppUrl('Quero fazer um pedido')}
                onClick={(e) => {
                  e.preventDefault();
                  openWhatsAppDirect('Quero fazer um pedido');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
