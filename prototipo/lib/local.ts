

export const LOCAL = {
  nome: 'Rancho Aroeira - O Quiosque do Churrasco',
  logradouro: 'BR-356, km 174',
  referencia: 'Curva de Grussaí',
  cidade: 'São João da Barra',
  uf: 'RJ',
  cep: '28200-000',
  lat: -21.718592,
  lng: -41.0622989,
  telefone: '(22) 99977-0750',
  telefoneE164: '+5522999770750',
  
  whatsapp: '5522999770750',
  email: 'ranchoaroeira1@gmail.com',
} as const;

const COORD = `${LOCAL.lat},${LOCAL.lng}`;


export const MAPA = {
  
  ver: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COORD)}`,
  rota: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(COORD)}`,
  
  waze: `https://waze.com/ul?ll=${COORD}&navigate=yes`,
  
  embed: `https://maps.google.com/maps?q=${COORD}&z=15&hl=pt-BR&output=embed`,
} as const;

export const ENDERECO_LINHA_1 = `${LOCAL.logradouro} — ${LOCAL.referencia}`;
export const ENDERECO_LINHA_2 = `${LOCAL.cidade} · ${LOCAL.uf} · ${LOCAL.cep}`;


export function linkWhatsApp(texto: string) {
  return `https://wa.me/${LOCAL.whatsapp}?text=${encodeURIComponent(texto)}`;
}

export function linkEmail(assunto: string, corpo: string) {
  return `mailto:${LOCAL.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}
