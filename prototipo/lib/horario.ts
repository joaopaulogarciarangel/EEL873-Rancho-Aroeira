

export const FUSO = 'America/Sao_Paulo';


export const DIAS_ABERTO = [5, 6, 0] as const;

export const ABRE_MIN = 11 * 60 + 30; 
export const FECHA_MIN = 15 * 60 + 30; 

export const NOMES_DIA = [
  'domingo',
  'segunda',
  'terça',
  'quarta',
  'quinta',
  'sexta',
  'sábado',
] as const;

const INDICE_POR_SIGLA: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

export type EstadoCasa = 'aberto' | 'abre-hoje' | 'fechado';

export interface StatusCasa {
  estado: EstadoCasa;
  
  texto: string;
}

interface Instante {
  dia: number;
  minutos: number;
}


export function instanteNoRestaurante(base: Date = new Date()): Instante {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(base);

  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((p) => p.type === tipo)?.value ?? '';

  const dia = INDICE_POR_SIGLA[valor('weekday')] ?? 0;
  
  const hora = Number(valor('hour')) % 24;
  const minuto = Number(valor('minute'));

  return { dia, minutos: hora * 60 + minuto };
}

function proximoDiaAberto(dia: number): number {
  for (let salto = 1; salto <= 7; salto++) {
    const candidato = (dia + salto) % 7;
    if ((DIAS_ABERTO as readonly number[]).includes(candidato)) return candidato;
  }
  return DIAS_ABERTO[0];
}


export const HORARIOS_RESERVA = [
  '11h30', '12h00', '12h30', '13h00', '13h30', '14h00', '14h30',
] as const;

export interface Servico {
  
  iso: string;
  
  dia: string;
  
  diaCompleto: string;
  
  data: string;
  
  hoje: boolean;
}


function hojeNoRestaurante(base: Date): { ano: number; mes: number; dia: number } {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(base);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((p) => p.type === tipo)?.value ?? 0);
  return { ano: valor('year'), mes: valor('month'), dia: valor('day') };
}


export function proximosServicos(quantos = 6, base: Date = new Date()): Servico[] {
  const { ano, mes, dia } = hojeNoRestaurante(base);
  const { minutos } = instanteNoRestaurante(base);
  const inicio = Date.UTC(ano, mes - 1, dia);

  
  const aindaDaHoje = minutos < FECHA_MIN;

  const servicos: Servico[] = [];
  for (let salto = 0; salto < 60 && servicos.length < quantos; salto++) {
    if (salto === 0 && !aindaDaHoje) continue;

    const d = new Date(inicio + salto * 86_400_000);
    if (!(DIAS_ABERTO as readonly number[]).includes(d.getUTCDay())) continue;

    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    servicos.push({
      iso: `${d.getUTCFullYear()}-${mm}-${dd}`,
      dia: NOMES_DIA[d.getUTCDay()].slice(0, 3),
      diaCompleto: NOMES_DIA[d.getUTCDay()],
      data: `${dd}/${mm}`,
      hoje: salto === 0,
    });
  }
  return servicos;
}

export function statusDaCasa(base: Date = new Date()): StatusCasa {
  const { dia, minutos } = instanteNoRestaurante(base);
  const abreHoje = (DIAS_ABERTO as readonly number[]).includes(dia);

  if (abreHoje && minutos >= ABRE_MIN && minutos < FECHA_MIN) {
    return { estado: 'aberto', texto: 'Servindo agora · até 15h30' };
  }

  if (abreHoje && minutos < ABRE_MIN) {
    return { estado: 'abre-hoje', texto: 'Abre hoje às 11h30' };
  }

  const proximo = proximoDiaAberto(dia);
  const prefixo = proximo === (dia + 1) % 7 ? 'Abre amanhã' : `Abre ${NOMES_DIA[proximo]}`;
  return { estado: 'fechado', texto: `${prefixo} às 11h30` };
}
