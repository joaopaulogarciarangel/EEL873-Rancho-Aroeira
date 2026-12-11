import type { Produto } from '@/data/cardapio';
import { CATEGORIA_EXECUTIVOS } from '@/data/opcoes';



export interface ItemPedido {
  uid: string;
  idProduto: string;
  nome: string;
  preco: number;
  quantidade: number;
  observacao: string;
  
  setor: 'cozinha' | 'bar' | 'balcao';
}


export interface ItemBruto {
  idProduto: string;
  idOpcao?: string;
  ponto?: string;
  acomps?: Record<string, number>;
  quantidade: number;
  
  sabor?: string;
}

const semAcentoMinusculo = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();


export function saborDoCardapio(produto: Produto, cru: unknown): string {
  const lista = produto.sabores ?? [];
  if (!lista.length || typeof cru !== 'string') return '';
  const dito = ` ${semAcentoMinusculo(cru).replace(/[^a-z]+/g, ' ')} `;
  const citados = lista.filter((s) => dito.includes(` ${semAcentoMinusculo(s)} `));
  return citados.length === 1 ? citados[0] : '';
}


export function montarIdFinal(idProduto: string, idOpcao?: string) {
  return idOpcao ? `${idProduto}-${idOpcao}` : idProduto;
}


export function montarObservacao(
  ponto: string,
  acompanhamentos: Record<string, number>,
  sabor = '',
) {
  const lista = Object.entries(acompanhamentos)
    .filter(([, qtd]) => qtd > 0)
    .map(([nome, qtd]) => (qtd > 1 ? `${qtd}x ${nome}` : nome))
    .join(', ');

  let texto = '';
  if (sabor) texto += `[Sabor: ${sabor}] `;
  if (ponto) texto += `[Ponto: ${ponto}] `;
  if (lista) texto += `com ${lista}`;
  return texto.trim();
}


export function montarNome(produto: Produto, rotulo?: string) {
  const base = produto.categoria === CATEGORIA_EXECUTIVOS
    ? `[Prato Executivo] ${produto.nome}`
    : produto.nome;
  return rotulo ? `${base} (${rotulo})` : base;
}

export function novoUid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}


export function adicionarItem(carrinho: ItemPedido[], novo: Omit<ItemPedido, 'uid' | 'quantidade'>) {
  const existente = carrinho.findIndex(
    (i) => i.idProduto === novo.idProduto && i.observacao === novo.observacao,
  );

  if (existente >= 0) {
    const copia = [...carrinho];
    copia[existente] = { ...copia[existente], quantidade: copia[existente].quantidade + 1 };
    return copia;
  }
  return [...carrinho, { ...novo, uid: novoUid(), quantidade: 1 }];
}

export function alterarQuantidade(carrinho: ItemPedido[], uid: string, delta: number) {
  return carrinho
    .map((i) => (i.uid === uid ? { ...i, quantidade: i.quantidade + delta } : i))
    .filter((i) => i.quantidade > 0);
}

export function subtotal(itens: ItemPedido[]) {
  return itens.reduce((total, i) => total + i.preco * i.quantidade, 0);
}

export function quantidadeTotal(itens: ItemPedido[]) {
  return itens.reduce((total, i) => total + i.quantidade, 0);
}

export function formatarBRL(valor: number) {
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}
