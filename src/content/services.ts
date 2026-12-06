/**
 * Lista de serviços da vitrine do Studio Rosa Beauty. É usada quando o banco de dados
 * não está configurado ou fica indisponível, para o site nunca ficar sem serviços.
 * Quando o painel estiver em uso, o que vale é o cadastro do banco (/admin/servicos).
 * Sem preços: valores só pelo WhatsApp.
 */
export const STATIC_CATEGORIES = [
  { slug: 'cabelos', name: 'Cabelos', sort: 10 },
  { slug: 'maquiagem-e-sobrancelhas', name: 'Maquiagem e sobrancelhas', sort: 20 },
  { slug: 'estetica', name: 'Estética', sort: 30 },
  { slug: 'unhas-e-pes', name: 'Unhas e pés', sort: 40 },
] as const;

export const STATIC_SERVICES: { category: (typeof STATIC_CATEGORIES)[number]['slug']; name: string; slug: string }[] = [
  { category: 'cabelos', name: 'Mechas', slug: 'mechas' },
  { category: 'cabelos', name: 'Correção de cor', slug: 'correcao-de-cor' },
  { category: 'cabelos', name: 'Coloração', slug: 'coloracao' },
  { category: 'cabelos', name: 'Mega Hair', slug: 'mega-hair' },
  { category: 'cabelos', name: 'Corte', slug: 'corte' },
  { category: 'cabelos', name: 'Progressiva', slug: 'progressiva' },
  { category: 'cabelos', name: 'Coloração pessoal', slug: 'coloracao-pessoal' },
  { category: 'cabelos', name: 'Terapia capilar', slug: 'terapia-capilar' },
  { category: 'maquiagem-e-sobrancelhas', name: 'Maquiagem', slug: 'maquiagem' },
  { category: 'maquiagem-e-sobrancelhas', name: 'Designer de sobrancelhas', slug: 'designer-de-sobrancelhas' },
  { category: 'estetica', name: 'Limpeza de pele', slug: 'limpeza-de-pele' },
  { category: 'estetica', name: 'Estética', slug: 'estetica' },
  { category: 'unhas-e-pes', name: 'Manicure', slug: 'manicure' },
  { category: 'unhas-e-pes', name: 'Pedicure', slug: 'pedicure' },
  { category: 'unhas-e-pes', name: 'Nail designer', slug: 'nail-designer' },
  { category: 'unhas-e-pes', name: 'Podologia', slug: 'podologia' },
];

/** Funcionamento informado pelas proprietárias (02/12/2026): folga domingo e segunda; segundas de dezembro abertas. */
export const STATIC_OPENING_HOURS = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday, is_open: weekday >= 2, open_time: '08:00', close_time: '18:00',
}));
export const STATIC_SPECIAL_HOURS = ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'].map((day) => ({ day, is_open: true }));
