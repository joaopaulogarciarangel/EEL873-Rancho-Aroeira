


export const OPCOES_ACOMPANHAMENTOS = [
  'Farofa',
  'Farofa de ovo',
  'Queijo provolone',
  'Batata rústica',
  'Aipim frito',
  'Linguiça',
  'Couve',
  'Cebola',
  'Molho vinagrete',
  'Banana frita',
  'Pão de alho',
] as const;


export const OPCOES_ACOMP_EXECUTIVO = ['Farofa', 'Couve', 'Molho vinagrete'] as const;


export const OPCOES_ACOMP_EXECUTIVO_CLIENTE = ['Molho vinagrete', 'Couve'] as const;


export const PONTOS_CARNE = [
  'Mal Passada',
  'Ao Ponto para Mal',
  'Ao Ponto',
  'Ao Ponto para Bem',
  'Bem Passada',
] as const;

export const CATEGORIA_CARNES = 'Carnes Principais';
export const CATEGORIA_EXECUTIVOS = 'Pratos Executivos';


export function precisaMontagem(categoria: string) {
  return categoria === CATEGORIA_CARNES || categoria === CATEGORIA_EXECUTIVOS;
}


const LIMITES: Record<string, number> = {
  [CATEGORIA_CARNES]: 4,
  
  [CATEGORIA_EXECUTIVOS]: 1,
};

export function limiteAcompanhamentos(categoria: string): number {
  return LIMITES[categoria] ?? 0;
}


export function acompanhamentosDoCliente(categoria: string): readonly string[] {
  if (categoria === CATEGORIA_EXECUTIVOS) return OPCOES_ACOMP_EXECUTIVO_CLIENTE;
  if (categoria === CATEGORIA_CARNES) return OPCOES_ACOMPANHAMENTOS;
  
  return [];
}


export function exigePonto(categoria: string) {
  return categoria === CATEGORIA_CARNES;
}
