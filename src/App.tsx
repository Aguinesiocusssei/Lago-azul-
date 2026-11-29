import { useState, useEffect, type FormEvent, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  UtensilsCrossed,
  Check,
  ChevronRight,
  Star,
  MapPin,
  Heart,
  Menu,
  X,
  Phone,
  Clock,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Sparkles,
} from 'lucide-react';
import { Logo } from './components/Logo';
import { SocialRainbowButtons } from './components/SocialRainbowButtons';
import { SectionDividerTitle } from './components/SectionDividerTitle';
import { DishModal } from './components/DishModal';
import { ReservationModal } from './components/ReservationModal';
import { PriceListPage } from './components/PriceListPage';
import { HoursPage } from './components/HoursPage';
import { BookingPage } from './components/BookingPage';
import { RESTAURANT_CONFIG } from './config/restaurant';
import {
  DISHES,
  FEATURED_MENU_HIGHLIGHTS,
  TESTIMONIALS,
  GALLERY_ITEMS,
  HOME_SHOWCASE_GALLERY,
  HERO_ESPLANADA_IMAGE,
  HOME_ABOUT_LAGOON_IMAGE,
  ABOUT_PAGE_IMAGE,
  type Dish,
} from './data/menuData';

type PageKey =
  | 'inicio'
  | 'cardapio'
  | 'horarios'
  | 'agendamento'
  | 'precos'
  | 'galeria'
  | 'sobre'
  | 'contacto';

const NAV_ITEMS: { key: Exclude<PageKey, 'precos'>; label: string }[] = [
  { key: 'inicio', label: 'Início' },
  { key: 'cardapio', label: 'Cardápio' },
  { key: 'horarios', label: 'Horários' },
  { key: 'agendamento', label: 'Agendamento' },
  { key: 'galeria', label: 'Galeria' },
  { key: 'sobre', label: 'Sobre Nós' },
  { key: 'contacto', label: 'Contacto' },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [preselectedDish, setPreselectedDish] = useState<string | undefined>(undefined);
  const [lightboxItem, setLightboxItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Contact page form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const navigateTo = (page: PageKey) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openReservation = (dishName?: string) => {
    setPreselectedDish(dishName);
    setReservationOpen(true);
  };

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  useEffect(() => {
    if (activePage !== 'inicio') return;
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-futuristic-card]'));
    if (cards.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        card.classList.add('is-visible');
      } else {
        observer.observe(card);
      }
    });

    return () => observer.disconnect();
  }, [activePage]);

  // Pré-carrega em segundo plano todas as imagens do site em formato WebP otimizado para abertura imediata
  useEffect(() => {
    const urls = Array.from(
      new Set([
        HERO_ESPLANADA_IMAGE,
        HOME_ABOUT_LAGOON_IMAGE,
        ABOUT_PAGE_IMAGE,
        './assets/fast/icons/whatsapp_icon.webp',
        './assets/fast/icons/instagram_icon.webp',
        ...DISHES.map((d) => d.image),
        ...GALLERY_ITEMS.map((g) => g.image),
        ...HOME_SHOWCASE_GALLERY.map((s) => s.image),
      ])
    );

    const preload = () => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(preload, { timeout: 300 });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(preload, 50);
    return () => window.clearTimeout(timer);
  }, []);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Por favor, preencha todos os campos antes de enviar.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      setContactError('Por favor, insira um endereço de e-mail válido.');
      return;
    }
    setContactError('');
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const homeTopDishes = DISHES.filter((d) => d.section === 'home-top');
  const cardapioDishes = DISHES.filter((d) => d.section === 'cardapio-page');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Pure White Sticky Top Bar */}
      <header className="sticky top-0 z-40 bg-white/98 backdrop-blur-sm border-b border-[#EEEEEE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Logo onClick={() => navigateTo('inicio')} />

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-sm xl:text-[15px] font-semibold"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  className={`px-2.5 xl:px-3.5 py-2 rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#00CFFF] text-[#1A1A1A] font-bold shadow-xs'
                      : 'text-[#1A1A1A] hover:text-[#FF5500] hover:bg-[#FFF1E6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Primary Action + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('precos')}
              className={`hidden sm:inline-flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-full font-bold text-sm xl:text-base transition-colors duration-200 shadow-xs cursor-pointer whitespace-nowrap shrink-0 ${
                activePage === 'precos'
                  ? 'bg-[#FF5500] text-white'
                  : 'bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A]'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 shrink-0" />
              <span>Ver Lista de Preços</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-11 h-11 rounded-xl border border-[#EEEEEE] bg-white text-[#1A1A1A] flex items-center justify-center hover:bg-[#F8F8F8] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#EEEEEE] px-4 py-4 space-y-2 shadow-sm">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-base transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#00CFFF] text-[#1A1A1A] font-bold'
                      : 'text-[#1A1A1A] hover:bg-[#F8F8F8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigateTo('precos')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-bold text-base mt-2 cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Ver Lista de Preços</span>
            </button>
            <a
              href={RESTAURANT_CONFIG.telHref}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-bold text-base"
            >
              <Phone className="w-4 h-4" />
              <span>Ligar: {RESTAURANT_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        )}
      </header>

      <main className="flex-1 bg-white">
        {/* ==================== PAGE: INÍCIO ==================== */}
        {activePage === 'inicio' && (
          <>
            {/* Hero Section: Imagem 100% visual de fundo com conteúdo 100% transparente */}
            <section className="relative w-full overflow-hidden border-b border-[#EEEEEE] min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center">
              {/* Background Image 100% Visual */}
              <img
                src={HERO_ESPLANADA_IMAGE}
                alt="Peixe grelhado na brasa servido com arroz temperado e limão no Restaurante Lagoa Azul"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />

              {/* 100% Transparent Content Overlay */}
              <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 bg-transparent">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-xl bg-transparent"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span aria-hidden="true" className="w-8 h-[2px] bg-[#FF5500] drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]" />
                    <span className="text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] text-[#FF6200] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                      RESTAURANTE LAGOA AZUL
                    </span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)] text-balance">
                    Sabor Inesquecível{' '}
                    <span className="block text-[#FF6200] mt-1 drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
                      em Cada Refeição!
                    </span>
                  </h1>

                  <p className="mt-5 text-lg sm:text-xl font-medium text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] leading-relaxed">
                    Uma experiência gastronómica única, com pratos deliciosos, ambiente
                    agradável e atendimento de excelência.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigateTo('cardapio')}
                      className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base sm:text-lg shadow-[0_6px_20px_rgba(0,207,255,0.35)] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-[#1A1A1A]" />
                      <span>Ver os Melhores Pratos</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('precos')}
                      className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-transparent hover:bg-white/15 border-2 border-white/85 text-white font-bold text-base sm:text-lg drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <UtensilsCrossed className="w-5 h-5 text-[#FF6200]" />
                      <span>Ver Lista de Preços</span>
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Nossos Pratos Mais Tops (6 Real Unique Photos #2..#7) */}
            <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <SectionDividerTitle
                  title="Nossos Pratos Mais Tops"
                  subtitle="Descubra os pratos que conquistam nossos clientes"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {homeTopDishes.map((dish, idx) => (
                    <motion.article
                      key={dish.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => setSelectedDish(dish)}
                      className="group bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.09)] hover:border-[#FF5500]/45 overflow-hidden transition-all duration-200 cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F8F8]">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="px-5 py-4 bg-white flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] truncate">
                            {dish.name}
                          </h3>
                          <p className="text-base sm:text-lg text-[#4A4A4A] mt-0.5 truncate">
                            {dish.shortSubtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDish(dish);
                          }}
                          aria-label={`Ver detalhes de ${dish.name}`}
                          className="w-10 h-10 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-[#1A1A1A] ml-0.5" />
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            </section>

            {/* Sabores da Nossa Cozinha — Imagens originais sem alterações com animações CSS futuristas ao rolar */}
            <section className="bg-[#F8F8F8] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto">
                <SectionDividerTitle
                  title="Pratos Servidos na Hora"
                  subtitle="Explore as nossas especialidades preparadas com frescura e sabor autêntico"
                />

                <div className="columns-1 sm:columns-2 lg:columns-3 gap-7">
                  {HOME_SHOWCASE_GALLERY.map((item, idx) => (
                    <article
                      key={item.id}
                      data-futuristic-card
                      role="button"
                      tabIndex={0}
                      style={{ '--reveal-delay': `${(idx % 3) * 80}ms` } as CSSProperties}
                      onClick={() => setLightboxItem(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxItem(item);
                        }
                      }}
                      className="futuristic-scroll-card break-inside-avoid mb-7 bg-white rounded-2xl border border-[#EAEAEA] shadow-[0_6px_22px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_34px_rgba(0,207,255,0.14)] hover:border-[#00CFFF]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00CFFF] overflow-hidden cursor-pointer"
                    >
                      <div className="futuristic-frame relative overflow-hidden bg-[#F8F8F8]">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto block transition-transform duration-500 ease-out hover:scale-[1.02]"
                        />
                        <div aria-hidden="true" className="futuristic-sheen" />
                      </div>

                      <div className="bg-white">
                        <div aria-hidden="true" className="futuristic-caption-line" />
                        <div className="p-5 sm:p-6">
                          <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] leading-snug">
                            {item.title}
                          </h3>
                          <p className="mt-2.5 text-base sm:text-lg text-[#333333] leading-relaxed">
                            {item.caption}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Sobre Nós (Pure White Section + Real Lagoon Photo #8) */}
            <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Real Lagoon Photo */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <div className="rounded-2xl overflow-hidden border border-[#EEEEEE] shadow-[0_8px_30px_rgba(0,0,0,0.06)] bg-[#F8F8F8] aspect-[4/3]">
                    <img
                      src={HOME_ABOUT_LAGOON_IMAGE}
                      alt="Vista real para a Lagoa Azul com bebida refrescante na varanda de madeira"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </motion.div>

                {/* About Text */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span aria-hidden="true" className="w-7 h-[2px] bg-[#FF5500]" />
                    <span className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#FF5500]">
                      SOBRE NÓS
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
                    Mais que um Restaurante,{' '}
                    <span className="text-[#FF5500]">um Lugar Especial</span>
                  </h2>

                  <p className="mt-4 text-lg sm:text-xl text-[#333333] leading-relaxed">
                    No Lagoa Azul, unimos boa comida, ambiente acolhedor e um atendimento de
                    qualidade para tornar cada refeição um momento inesquecível.
                  </p>

                  <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <ul className="space-y-3">
                      {[
                        'Comida de qualidade',
                        'Ambiente agradável',
                        'Atendimento de excelência',
                      ].map((pillar) => (
                        <li key={pillar} className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-md bg-[#FF5500] text-white flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[2.8]" />
                          </span>
                          <span className="text-lg font-bold text-[#1A1A1A]">
                            {pillar}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col items-start sm:items-end gap-4">
                      <div className="text-left sm:text-right">
                        <p className="font-script text-3xl sm:text-4xl font-bold text-[#1A1A1A] leading-tight">
                          Aqui, o sabor é ainda melhor!
                        </p>
                        <svg
                          viewBox="0 0 220 12"
                          className="w-44 h-3 mt-0.5 sm:ml-auto"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 8C65 2 145 2 216 9"
                            stroke="#FF5500"
                            strokeWidth="3"
                            strokeLinecap="round"
                            fill="none"
                          />
                        </svg>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigateTo('sobre')}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Conheça Nossa História</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Nosso Cardápio em Destaque (Alternating #F8F8F8 — Real R$ Prices + Dedicated Lista de Preços Page Link) */}
            <section className="bg-[#F8F8F8] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto">
                <SectionDividerTitle title="Nosso Cardápio em Destaque" />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {FEATURED_MENU_HIGHLIGHTS.map((item) => {
                    const matchedDish = DISHES.find((d) => d.id === item.dishId);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (matchedDish) setSelectedDish(matchedDish);
                        }}
                        className="group bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:border-[#FF5500]/50 p-6 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-sm font-bold uppercase tracking-wider text-[#FF5500]">
                            Especialidade
                          </span>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] mt-1 leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-base text-[#4A4A4A] mt-1.5">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#EEEEEE] flex items-center justify-between">
                          <span className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] tabular-nums">
                            {item.price}
                          </span>
                          <span className="w-9 h-9 rounded-full bg-[#00CFFF] text-[#1A1A1A] flex items-center justify-center group-hover:scale-105 transition-transform">
                            <ChevronRight className="w-5 h-5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {/* 6th Card: Ver a Lista Completa de Preços (Abre a Página Lista de Preços) */}
                  <button
                    type="button"
                    onClick={() => navigateTo('precos')}
                    className="group bg-white rounded-2xl border border-[#FF5500]/60 hover:border-[#FF5500] hover:bg-[#FFF1E6] shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-6 flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-full bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                      <UtensilsCrossed className="w-6 h-6" />
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-[#1A1A1A] leading-snug">
                      Ver a Lista Completa de Preços
                    </span>
                    <ArrowRight className="w-5 h-5 text-[#FF5500] mt-2.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </section>

            {/* WhatsApp & Instagram Spinning Rainbow Buttons */}
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: CARDÁPIO ==================== */}
        {activePage === 'cardapio' && (
          <>
            {/* Cardápio Top Banner on Pure White */}
            <section className="bg-white border-b border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm sm:text-base font-extrabold uppercase tracking-[0.16em] text-[#FF5500]">
                      NOSSOS PRATOS MAIS POPULARES
                    </span>
                    <span aria-hidden="true" className="w-16 h-[2px] bg-[#FF5500]" />
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
                    Melhores Pratos{' '}
                    <span className="block text-[#FF5500]">do Nosso Restaurante</span>
                  </h1>

                  <p className="mt-4 text-lg sm:text-xl text-[#333333] max-w-lg leading-relaxed">
                    Sabor, frescura e qualidade em cada prato. Descubra os favoritos dos
                    nossos clientes!
                  </p>
                </div>

                <div className="bg-[#FFF1E6] border border-[#FF5500]/25 rounded-2xl px-7 py-5 self-start lg:self-center">
                  <p className="font-script text-3xl sm:text-4xl font-bold text-[#1A1A1A] leading-tight">
                    Uma experiência gastronómica única!
                  </p>
                  <svg
                    viewBox="0 0 220 12"
                    className="w-48 h-3 mt-1"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 8C65 2 145 2 216 9"
                      stroke="#FF5500"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                </div>
              </div>
            </section>

            {/* 4 Unique Real Dish Cards (#9..#12) on Pure White */}
            <section className="bg-white py-14 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-7">
                {cardapioDishes.map((dish, idx) => (
                  <motion.article
                    key={dish.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.09)] overflow-hidden flex flex-col sm:flex-row transition-all duration-200"
                  >
                    <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#F8F8F8] shrink-0">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col bg-white">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-2xl font-extrabold text-[#1A1A1A]">
                          {dish.name}
                        </h2>
                        <span className="text-xl sm:text-2xl font-extrabold text-[#FF5500] whitespace-nowrap tabular-nums">
                          {dish.price}
                        </span>
                      </div>

                      <p className="mt-2.5 text-base sm:text-lg text-[#4A4A4A] leading-relaxed flex-1">
                        {dish.description}
                      </p>

                      <div className="mt-4 flex items-center gap-1.5 text-base">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                            />
                          ))}
                        </div>
                        <span className="font-extrabold text-[#1A1A1A] ml-1 tabular-nums">
                          {dish.rating.toFixed(1)}
                        </span>
                        <span className="text-[#4A4A4A] text-sm tabular-nums">
                          ({dish.reviews} avaliações)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedDish(dish)}
                        className="mt-5 w-full inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Ver Detalhes</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>

              {/* Direct Callout to Dedicated Price List Page */}
              <div className="max-w-7xl mx-auto mt-10 text-center">
                <button
                  type="button"
                  onClick={() => navigateTo('precos')}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base sm:text-lg shadow-[0_6px_20px_rgba(0,207,255,0.25)] transition-colors cursor-pointer"
                >
                  <UtensilsCrossed className="w-5 h-5" />
                  <span>Abrir Página Completa da Lista de Preços (R$)</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </section>

            {/* O Que Dizem os Nossos Clientes (Pure White Section + Pure White Cards) */}
            <section className="bg-[#F8F8F8] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto">
                <SectionDividerTitle title="O Que Dizem os Nossos Clientes" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {TESTIMONIALS.map((t, idx) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-start gap-4"
                    >
                      <div
                        className={`w-14 h-14 rounded-full ${t.accentBg} ${t.accentText} font-extrabold text-lg flex items-center justify-center shrink-0 border border-[#EEEEEE]`}
                      >
                        {t.initials}
                      </div>
                      <div>
                        <p className="text-base sm:text-lg text-[#333333] leading-relaxed">
                          {t.quote}
                        </p>
                        <div className="mt-3 font-extrabold text-lg text-[#1A1A1A]">
                          {t.name}
                        </div>
                        <div className="flex items-center gap-0.5 mt-1">
                          {Array.from({ length: t.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Reservation CTA Banner on Pure White Base */}
            <section className="bg-[#FFF1E6] py-12 px-4 sm:px-6 lg:px-8 border-t border-[#EEEEEE]">
              <div className="max-w-7xl mx-auto rounded-2xl border border-[#EEEEEE] shadow-[0_8px_30px_rgba(0,0,0,0.05)] bg-white px-6 sm:px-10 py-10 sm:py-12 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
                    Venha{' '}
                    <span className="text-[#FF5500]">viver essa experiência!</span>
                  </h2>
                  <p className="mt-2 text-lg text-[#333333]">
                    Lagoa Azul Restaurante — Sabor que fica na memória.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openReservation()}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base sm:text-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UtensilsCrossed className="w-5 h-5" />
                  <span>Faça já a sua Reserva</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </section>

            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: HORÁRIOS ==================== */}
        {activePage === 'horarios' && (
          <>
            <HoursPage onNavigateToBooking={() => navigateTo('agendamento')} />
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: AGENDAMENTO & LOCALIZAÇÃO ==================== */}
        {activePage === 'agendamento' && (
          <>
            <BookingPage
              preselectedDish={preselectedDish}
              onNavigateToHours={() => navigateTo('horarios')}
            />
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: LISTA DE PREÇOS DEDICADA ==================== */}
        {activePage === 'precos' && (
          <>
            <PriceListPage onOpenReservation={(dishName) => openReservation(dishName)} />
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: GALERIA (#13..#15) ==================== */}
        {activePage === 'galeria' && (
          <>
            <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <SectionDividerTitle
                  title="Nossa Galeria"
                  subtitle="Momentos reais à beira da lagoa, mesas fartas na esplanada e pratos servidos na hora"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                  {GALLERY_ITEMS.map((item, idx) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: idx * 0.05 }}
                      onClick={() => setLightboxItem(item)}
                      className="group bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.09)] overflow-hidden text-left cursor-pointer transition-all duration-200 flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F8F8]">
                        <img
                          src={item.image}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 bg-white flex-1">
                        <h3 className="text-xl font-extrabold text-[#1A1A1A]">
                          {item.title}
                        </h3>
                        <p className="text-base text-[#4A4A4A] mt-1.5">{item.caption}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </section>
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: SOBRE NÓS (#16) ==================== */}
        {activePage === 'sobre' && (
          <>
            <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span aria-hidden="true" className="w-7 h-[2px] bg-[#FF5500]" />
                    <span className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#FF5500]">
                      NOSSA HISTÓRIA
                    </span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
                    Tradição, Frescura e{' '}
                    <span className="text-[#FF5500]">Hospitalidade à Beira da Lagoa</span>
                  </h1>
                  <p className="mt-5 text-lg sm:text-xl text-[#333333] leading-relaxed">
                    O Restaurante Lagoa Azul nasceu do desejo de celebrar os melhores
                    sabores do mar e da terra num ambiente descontraído, luminoso e
                    acolhedor. Todos os dias selecionamos peixes frescos, ostras e
                    camarões para servir pratos preparados na hora.
                  </p>
                  <p className="mt-4 text-lg sm:text-xl text-[#333333] leading-relaxed">
                    Na nossa esplanada rodeada de verde e com vista privilegiada para as
                    águas calmas da lagoa, famílias e amigos reúnem-se para desfrutar de
                    refeições memoráveis com atendimento próximo e dedicado.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-4">
                    <button
                      type="button"
                      onClick={() => openReservation()}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer"
                    >
                      <span>Faça já a sua Reserva</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('precos')}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#FFF1E6] border border-[#E2E2E2] text-[#1A1A1A] font-bold text-base transition-colors cursor-pointer"
                    >
                      <span>Ver Lista de Preços</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="rounded-2xl overflow-hidden border border-[#EEEEEE] shadow-[0_8px_30px_rgba(0,0,0,0.06)] aspect-[16/10] bg-[#F8F8F8]">
                    <img
                      src={ABOUT_PAGE_IMAGE}
                      alt="Mesa completa com camarões, pirão e arroz na varanda do Restaurante Lagoa Azul"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      {
                        icon: ChefHat,
                        title: 'Cozinha na Hora',
                        text: 'Peixes e mariscos frescos preparados no momento do pedido.',
                      },
                      {
                        icon: Sparkles,
                        title: 'Esplanada Natural',
                        text: 'Ambiente ao ar livre com sombra agradável e vista única.',
                      },
                      {
                        icon: Heart,
                        title: 'Atendimento',
                        text: 'Equipa atenciosa dedicada ao seu conforto em cada visita.',
                      },
                    ].map((pillar) => (
                      <div
                        key={pillar.title}
                        className="bg-white rounded-2xl border border-[#EEEEEE] p-5 shadow-xs"
                      >
                        <pillar.icon className="w-6 h-6 text-[#FF5500] mb-2" />
                        <h3 className="text-base font-extrabold text-[#1A1A1A]">
                          {pillar.title}
                        </h3>
                        <p className="text-sm text-[#4A4A4A] mt-1 leading-relaxed">
                          {pillar.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}

        {/* ==================== PAGE: CONTACTO ==================== */}
        {activePage === 'contacto' && (
          <>
            <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-6xl mx-auto">
                <SectionDividerTitle
                  title="Fale Connosco"
                  subtitle="Visite a nossa esplanada, faça a sua reserva ou envie-nos uma mensagem"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Info Cards */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-5 flex items-start gap-4">
                      <span className="w-11 h-11 rounded-xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold text-[#1A1A1A]">Localização</h3>
                        <p className="text-base text-[#4A4A4A] mt-1">
                          {RESTAURANT_CONFIG.streetAddress}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateTo('agendamento')}
                          className="mt-2 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FF5500] hover:text-[#E04800] cursor-pointer"
                        >
                          <span>Ver localização em tempo real no Google Maps</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-5 flex items-start gap-4">
                      <span className="w-11 h-11 rounded-xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold text-[#1A1A1A]">
                          Horário de Funcionamento
                        </h3>
                        <p className="text-base text-[#4A4A4A] mt-1">
                          {RESTAURANT_CONFIG.hoursSummary}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateTo('horarios')}
                          className="mt-2 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FF5500] hover:text-[#E04800] cursor-pointer"
                        >
                          <span>Ver todos os horários organizados</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <a
                      href={RESTAURANT_CONFIG.telHref}
                      className="bg-white rounded-2xl border border-[#EEEEEE] hover:border-[#FF5500]/50 shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-5 flex items-start gap-4 transition-colors block"
                    >
                      <span className="w-11 h-11 rounded-xl bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold text-[#1A1A1A]">
                          Telefone de Atendimento &amp; WhatsApp
                        </h3>
                        <p className="text-lg font-black text-[#FF5500] mt-1">
                          {RESTAURANT_CONFIG.phoneDisplay}
                        </p>
                        <p className="text-sm text-[#4A4A4A] mt-0.5">
                          Toque aqui para ligar diretamente para o atendimento
                        </p>
                      </div>
                    </a>
                  </div>

                  {/* Contact Form */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.05)] p-6 sm:p-8">
                    {contactSuccess ? (
                      <div className="text-center py-8">
                        <div className="w-14 h-14 rounded-full bg-[#E6FAFF] text-[#0099C2] flex items-center justify-center mx-auto mb-4">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-2xl font-extrabold text-[#1A1A1A]">
                          Mensagem Enviada!
                        </h3>
                        <p className="text-base text-[#4A4A4A] mt-2">
                          Agradecemos o seu contacto. A nossa equipa responderá com a
                          maior brevidade.
                        </p>
                        <button
                          type="button"
                          onClick={() => setContactSuccess(false)}
                          className="mt-5 px-7 py-3 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-bold text-base cursor-pointer"
                        >
                          Enviar Nova Mensagem
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <h3 className="text-2xl font-extrabold text-[#1A1A1A]">
                          Envie uma Mensagem
                        </h3>
                        {contactError && (
                          <div className="p-3 rounded-xl bg-[#FFF1E6] border border-[#FF5500]/40 text-base text-[#1A1A1A] font-medium">
                            {contactError}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                              Nome
                            </label>
                            <input
                              type="text"
                              value={contactName}
                              onChange={(e) => setContactName(e.target.value)}
                              placeholder="O seu nome"
                              className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                              E-mail
                            </label>
                            <input
                              type="email"
                              value={contactEmail}
                              onChange={(e) => setContactEmail(e.target.value)}
                              placeholder="seuemail@exemplo.com"
                              className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
                            Mensagem
                          </label>
                          <textarea
                            rows={4}
                            value={contactMessage}
                            onChange={(e) => setContactMessage(e.target.value)}
                            placeholder="Dúvidas sobre reservas, eventos ou pratos especiais..."
                            className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF] resize-none"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-8 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer"
                        >
                          Enviar Mensagem
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </section>
            <SocialRainbowButtons onOpenReservation={() => openReservation()} />
          </>
        )}
      </main>

      {/* Pure White Footer */}
      <footer className="bg-white border-t border-[#EEEEEE] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <Logo size="sm" onClick={() => navigateTo('inicio')} />

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-base font-semibold text-[#1A1A1A]">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF5500] shrink-0" />
              <span>Serviço de qualidade</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Star className="w-4 h-4 fill-[#FF5500] text-[#FF5500] shrink-0" />
              <span>Clientes satisfeitos</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Heart className="w-4 h-4 fill-[#FF5500] text-[#FF5500] shrink-0" />
              <span>Comida de excelência</span>
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#4A4A4A] text-center lg:text-right">
            © 2025 Lagoa Azul Restaurante. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Dish Detail Modal */}
      <DishModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onReserve={(dishName) => openReservation(dishName)}
      />

      {/* Reservation Modal */}
      <ReservationModal
        isOpen={reservationOpen}
        preselectedDish={preselectedDish}
        onClose={() => setReservationOpen(false)}
      />

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl border border-[#EEEEEE] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Fechar imagem"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white border border-[#EEEEEE] text-[#1A1A1A] flex items-center justify-center cursor-pointer hover:bg-[#F8F8F8]"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxItem.image}
              alt={lightboxItem.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-[#F8F8F8]"
            />
            <div className="p-5 bg-white">
              <h3 className="text-xl font-extrabold text-[#1A1A1A]">
                {lightboxItem.title}
              </h3>
              <p className="text-base text-[#4A4A4A] mt-1">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
