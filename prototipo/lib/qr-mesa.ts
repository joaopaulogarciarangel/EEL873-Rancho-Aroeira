import { NUMEROS_DAS_MESAS } from './mesas';

/** Protótipo: o QR da mesa contém um endereço terminado em `/mesa/N`. */
export function caminhoDaMesa(texto: string, _origem: string): string | null {
  const m = /\/mesa\/(\d+)/.exec(texto) ?? /[?&]mesa=(\d+)/.exec(texto);
  const n = m ? Number(m[1]) : NaN;
  if (!NUMEROS_DAS_MESAS.includes(n)) return null;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/cardapio/?mesa=${n}`;
}
