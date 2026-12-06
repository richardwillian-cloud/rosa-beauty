/** Dados oficiais do salão. Fonte única para site, rodapé, SEO e WhatsApp. */
export const SALON = {
  name: 'Rosa Beauty Concept',
  physicalName: 'Studio Rosa Beauty',
  owners: ['Tamires', 'Taís'],
  whatsappInternational: '5521996384647',
  whatsappDisplay: '(21) 99638-4647',
  instagramUrl: 'https://www.instagram.com/rosabeautconcept/',
  instagramHandle: '@rosabeautconcept',
  address: {
    street: 'Avenida Automóvel Clube, 3249, loja 7',
    district: 'Vilar dos Teles',
    city: 'São João de Meriti',
    state: 'RJ',
    zip: '25561-170',
  },
  timezone: 'America/Sao_Paulo',
} as const;

export function fullAddress(): string {
  const a = SALON.address;
  return `${a.street}, ${a.district}, ${a.city} - ${a.state}, CEP ${a.zip}`;
}

export function mapsDirectionsUrl(): string {
  const q = encodeURIComponent(`${SALON.name}, ${fullAddress()}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}

export function mapsEmbedUrl(): string {
  const q = encodeURIComponent(`${SALON.address.street}, ${SALON.address.district}, ${SALON.address.city} - ${SALON.address.state}`);
  return `https://www.google.com/maps?q=${q}&output=embed`;
}
