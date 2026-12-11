/**
 * Dados FICTÍCIOS do protótipo. Servem só para as telas terem o que mostrar:
 * vendas, estoque e recados abaixo foram gerados de forma aleatória e não
 * representam números reais do restaurante.
 */
import { PRODUTOS } from '@/data/cardapio';

type Linha = Record<string, any>;

/** Gerador pseudoaleatório com semente fixa: os dados saem iguais em toda abertura. */
function aleatorio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function item(idProduto: string, quantidade: number, observacao = '') {
  const p = PRODUTOS.find((x) => x.id === idProduto) ?? PRODUTOS[0];
  const preco = p.opcoesTamanho?.[0]?.preco ?? p.preco;
  const nome = p.opcoesTamanho?.[0] ? `${p.nome} (${p.opcoesTamanho[0].rotulo})` : p.nome;
  return {
    uid: `${idProduto}-${Math.random().toString(36).slice(2, 8)}`,
    idProduto: p.opcoesTamanho?.[0] ? `${p.id}_${p.opcoesTamanho[0].idOpcao}` : p.id,
    nome, preco, quantidade, observacao, setor: p.setor,
  };
}

function vendas(): Linha[] {
  const r = aleatorio(42);
  const linhas: Linha[] = [];
  const pagamentos = ['Pix', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro'];
  const climas = ['Ensolarado', 'Nublado', 'Chuvoso'];
  const hoje = new Date();
  let id = 1;
  for (let d = 45; d >= 1; d--) {
    const dia = new Date(hoje);
    dia.setDate(hoje.getDate() - d);
    const semana = dia.getDay();
    if (semana !== 0 && semana !== 5 && semana !== 6) continue; // abre sexta a domingo
    const clima = climas[Math.floor(r() * climas.length)];
    const mesas = 6 + Math.floor(r() * 10);
    for (let m = 0; m < mesas; m++) {
      const hora = new Date(dia);
      hora.setHours(11 + Math.floor(r() * 4), Math.floor(r() * 60), 0, 0);
      const itens = [];
      const nItens = 2 + Math.floor(r() * 4);
      for (let k = 0; k < nItens; k++) {
        const p = PRODUTOS[Math.floor(r() * PRODUTOS.length)];
        itens.push(item(p.id, 1 + Math.floor(r() * 2)));
      }
      const valor = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
      linhas.push({
        id: id++,
        mesa: 1 + Math.floor(r() * 15),
        itens,
        valor_total: Math.round(valor * 100) / 100,
        forma_pagamento: pagamentos[Math.floor(r() * pagamentos.length)],
        taxa_servico_paga: r() > 0.25,
        tempo_preparo_min: 12 + Math.floor(r() * 18),
        clima_condicao: clima,
        clima_temperatura: 22 + Math.floor(r() * 10),
        criado_em: hora.toISOString(),
      });
    }
  }
  return linhas;
}

function pedidosAtivos(): Linha[] {
  const agora = Date.now();
  const p = (min: number) => new Date(agora - min * 60_000).toISOString();
  const carne = PRODUTOS.find((x) => x.categoria === 'Carnes Principais');
  const bebida = PRODUTOS.find((x) => x.setor === 'bar');
  const outro = PRODUTOS.find((x) => x.setor === 'cozinha' && x.categoria !== 'Carnes Principais');
  return [
    { id: 1, mesa: 3, status: 'pendente', origem: 'garcom', created_at: p(4),
      itens: [item(carne?.id ?? PRODUTOS[0].id, 1, '[Ponto: Ao ponto] [Farofa, Vinagrete]'), item(bebida?.id ?? PRODUTOS[1].id, 2)] },
    { id: 2, mesa: 7, status: 'preparando', origem: 'cliente', created_at: p(11),
      itens: [item(outro?.id ?? PRODUTOS[2].id, 2)] },
  ];
}

function estoque(): Linha[] {
  const insumos: [string, string, string, number, number, number][] = [
    ['Picanha', 'Carnes', 'kg', 18, 5, 79.9],
    ['Fraldinha', 'Carnes', 'kg', 4, 5, 49.9],
    ['Linguiça', 'Carnes', 'kg', 12, 5, 29.9],
    ['Arroz', 'Mercearia', 'kg', 25, 10, 6.5],
    ['Farinha de mandioca', 'Mercearia', 'kg', 8, 10, 9.9],
    ['Refrigerante lata', 'Bebidas', 'un', 96, 48, 3.2],
    ['Água mineral', 'Bebidas', 'un', 60, 24, 1.5],
    ['Cerveja long neck', 'Bebidas', 'un', 30, 48, 5.4],
    ['Carvão', 'Insumos', 'saco', 6, 4, 32],
  ];
  return insumos.map(([nome, cat, un, qtd, min, custo], i) => ({
    id: i + 1, nome_produto: nome, categoria: cat, unidade_medida: un, quantidade_atual: qtd,
    estoque_minimo: min, custo_unitario: custo, status: qtd < min ? 'Baixo' : 'Adequado',
  }));
}

export function dadosIniciais(tabela: string): Linha[] {
  switch (tabela) {
    case 'vendas_historico': return vendas();
    case 'pedidos': return pedidosAtivos();
    case 'estoque': return estoque();
    case 'feedbacks': return [
      { id: 1, mensagem: 'A picanha estava ótima, mas a música estava alta demais.', criado_em: new Date(Date.now() - 3 * 864e5).toISOString(), lido: false },
      { id: 2, mensagem: 'Poderiam ter opção de suco sem açúcar.', criado_em: new Date(Date.now() - 6 * 864e5).toISOString(), lido: true },
    ];
    case 'sessoes_mesa': return [
      { id: 'demo-7', mesa: 7, aberta_em: new Date(Date.now() - 20 * 60_000).toISOString(),
        expira_em: new Date(Date.now() + 160 * 60_000).toISOString(), ultima_voz_em: null, falas_na_sessao: 0, criada_por: 'qr' },
    ];
    default: return [];
  }
}
