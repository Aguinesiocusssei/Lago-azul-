export const RESTAURANT_CONFIG = {
  name: 'Restaurante Lagoa Azul',
  shortName: 'Lagoa Azul',
  since: '1986',
  regionLabel: 'Costa da Lagoa · Florianópolis - SC',
  streetAddress:
    'Servidão Caminho Costa da Lagoa, 177 - Costa da Lagoa, Florianópolis - SC, 88062-370, Brasil',
  plusCode: 'FG5Q+CP Costa da Lagoa, Florianópolis - SC, Brasil',
  cityRegion: 'Costa da Lagoa, Florianópolis - SC, 88062-370, Brasil',
  phoneDisplay: '+55 48 3335-3009',
  phoneDigits: '554833353009',
  telHref: 'tel:+554833353009',
  instagramHandle: 'lagoaazulrestaurante',
  instagramDisplay: '@lagoaazulrestaurante',
  instagramWebUrl: 'https://www.instagram.com/lagoaazulrestaurante/',
  instagramAppUrl: 'instagram://user?username=lagoaazulrestaurante',
  defaultWhatsappMessage: 'Quero fazer um pedido',
  mapsSearchQuery:
    'Restaurante Lagoa Azul Servidão Caminho Costa da Lagoa 177 Florianópolis SC',
  mapsFallbackSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Servid%C3%A3o+Caminho+Costa+da+Lagoa+177+Florian%C3%B3polis+SC',
  hoursSummary: 'Domingo a Sábado · 09:00–18:30',
} as const;

export interface DailySchedule {
  day: string;
  hours: string;
  isOpen: boolean;
}

export const WEEKLY_SCHEDULE: DailySchedule[] = [
  { day: 'Domingo', hours: '09:00–18:30', isOpen: true },
  { day: 'Segunda', hours: '09:00–18:30', isOpen: true },
  { day: 'Terça', hours: '09:00–18:30', isOpen: true },
  { day: 'Quarta', hours: '09:00–18:30', isOpen: true },
  { day: 'Quinta', hours: '09:00–18:30', isOpen: true },
  { day: 'Sexta', hours: '09:00–18:30', isOpen: true },
  { day: 'Sábado', hours: '09:00–18:30', isOpen: true },
];

export const SERVICE_PERIODS = [
  {
    title: 'Abertura na Costa da Lagoa',
    time: 'A partir das 09:00',
    description:
      'Recepção na esplanada à beira da lagoa com espaço familiar, bebidas geladas e atendimento contínuo.',
  },
  {
    title: 'Almoço de Frutos do Mar',
    time: '09:00 – 18:30',
    description:
      'Receitas caseiras de frutos do mar, peixes frescos na brasa, ostras gratinadas, moquecas e cervejas.',
  },
  {
    title: 'Atendimento Contínuo até o Fechamento',
    time: 'Fecha às 18:30',
    description:
      'Aberto todos os dias da semana (Domingo a Sábado) das 09:00 às 18:30 na Servidão Caminho Costa da Lagoa, 177.',
  },
] as const;
