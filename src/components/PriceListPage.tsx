import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, UtensilsCrossed } from 'lucide-react';
import {
  FULL_PRICE_LIST,
  PRICE_CATEGORIES,
  type PriceCategory,
} from '../data/menuData';
import { SectionDividerTitle } from './SectionDividerTitle';

interface PriceListPageProps {
  onOpenReservation: (dishName?: string) => void;
}

const ORDERED_CATEGORIES = PRICE_CATEGORIES.filter(
  (cat): cat is PriceCategory => cat !== 'Todos'
);

export function PriceListPage({ onOpenReservation }: PriceListPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | PriceCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = FULL_PRICE_LIST.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Todos' || item.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.price.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  const visibleCategories = ORDERED_CATEGORIES.filter((cat) =>
    filteredItems.some((item) => item.category === cat)
  );

  return (
    <>
      {/* Header Banner on Pure White */}
      <section className="bg-white border-b border-[#EEEEEE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span aria-hidden="true" className="w-8 h-[2px] bg-[#FF5500]" />
              <span className="text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] text-[#FF5500]">
                TABELA COMPLETA · PREÇOS EM REAIS (R$)
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A1A1A] leading-tight text-balance">
              Lista Completa de{' '}
              <span className="text-[#FF5500]">Preços</span>
            </h1>

            <p className="mt-3 text-lg sm:text-xl text-[#333333] max-w-2xl leading-relaxed">
              Todos os tipos de pratos, porções, acompanhamentos e bebidas com os
              valores atualizados em Reais (R$).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative">
              <Search className="w-5 h-5 text-[#4A4A4A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar prato ou bebida..."
                aria-label="Pesquisar prato ou bebida"
                className="w-full sm:w-80 pl-12 pr-4 py-3.5 rounded-full bg-white border border-[#E0E0E0] text-base text-[#1A1A1A] focus:outline-none focus:border-[#00CFFF]"
              />
            </div>

            <button
              type="button"
              onClick={() => onOpenReservation()}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <UtensilsCrossed className="w-5 h-5" />
              <span>Reservar Mesa</span>
            </button>
          </div>
        </div>
      </section>

      {/* Category Filter Strip */}
      <section className="bg-[#F8F8F8] border-b border-[#EEEEEE] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {PRICE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2.5 rounded-full text-sm sm:text-base font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#00CFFF] text-[#1A1A1A] shadow-xs'
                      : 'bg-white text-[#333333] border border-[#EEEEEE] hover:border-[#FF5500] hover:text-[#FF5500]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean Text-Only Price List Grouped by Dish Type on Pure White */}
      <section className="bg-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionDividerTitle
            title={
              selectedCategory === 'Todos'
                ? 'Tipos de Pratos e Preços'
                : selectedCategory
            }
            subtitle={`${filteredItems.length} ${
              filteredItems.length === 1 ? 'item listado' : 'itens listados'
            }`}
          />

          {filteredItems.length === 0 ? (
            <div className="text-center py-16 bg-[#F8F8F8] rounded-2xl border border-[#EEEEEE]">
              <p className="text-xl sm:text-2xl font-bold text-[#1A1A1A]">
                Nenhum prato encontrado para “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Todos');
                }}
                className="mt-5 px-7 py-3 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-bold text-base cursor-pointer"
              >
                Mostrar Todos os Pratos
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {visibleCategories.map((category) => {
                const items = filteredItems.filter((item) => item.category === category);
                return (
                  <motion.section
                    key={category}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_6px_24px_rgba(0,0,0,0.04)] overflow-hidden"
                  >
                    {/* Dish Type Heading */}
                    <div className="bg-[#FFF1E6] border-b border-[#EEEEEE] px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
                        <span className="text-[#FF5500]">{category}</span>
                      </h2>
                      <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#4A4A4A] tabular-nums shrink-0">
                        {items.length} {items.length === 1 ? 'opção' : 'opções'}
                      </span>
                    </div>

                    {/* Dish Name + Details + Price Rows */}
                    <ul className="divide-y divide-[#EEEEEE]">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6 hover:bg-[#F8F8F8]/70 transition-colors"
                        >
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] leading-snug">
                              {item.name}
                            </h3>
                            <p className="mt-1 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          <div className="shrink-0 sm:text-right">
                            <span className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] tabular-nums whitespace-nowrap">
                              {item.price}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </motion.section>
                );
              })}
            </div>
          )}

          {/* Menu Notes from the Printed Cardápio */}
          <div className="mt-12 bg-[#FFF1E6] border border-[#FF5500]/25 rounded-2xl p-6 sm:p-8 text-center text-base sm:text-lg text-[#333333] space-y-1.5">
            <p className="font-extrabold text-[#1A1A1A] text-lg sm:text-xl">
              Observações do Cardápio:
            </p>
            <p>
              • Meia refeição / para uma pessoa será cobrado 70% referente ao valor de 2 pessoas. · • Modificações nos pratos terão acréscimo conforme tabela (R$ 5,00 / R$ 7,00).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
