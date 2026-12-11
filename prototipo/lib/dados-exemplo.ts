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
    idProduto: p.opcoesTamanho?.[0] ? `${p.id}-${p.opcoesTamanho[0].idOpcao}` : p.id,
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
  for (let d = 45; d >= 0; d--) {
    const dia = new Date(hoje);
    dia.setDate(hoje.getDate() - d);
    const semana = dia.getDay();
    // Abre sexta a domingo; "hoje" sempre tem vendas, para o painel do dia ter o que mostrar.
    if (d > 0 && semana !== 0 && semana !== 5 && semana !== 6) continue;
    const clima = climas[Math.floor(r() * climas.length)];
    const mesas = d === 0 ? 9 : 6 + Math.floor(r() * 10);
    for (let m = 0; m < mesas; m++) {
      const hora = new Date(dia);
      if (d === 0) hora.setTime(hoje.getTime() - (20 + m * 25) * 60_000);
      else hora.setHours(11 + Math.floor(r() * 4), Math.floor(r() * 60), 0, 0);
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
  const t = (min: number) => new Date(agora - min * 60_000).toISOString();
  const pedido = (id: number, mesa: number, status: string, origem: string, min: number, itens: any[]) =>
    ({ id, mesa, status, origem, created_at: t(min), itens, ...(status === 'entregue' ? { entregue_em: t(min - 15) } : {}) });
  return [
    pedido(1, 2, 'entregue', 'garcom', 48, [item('c1', 1, '[Ponto: Ao ponto] [Farofa, Vinagrete, Aipim frito]'), item('b21', 2)]),
    pedido(2, 2, 'pendente', 'garcom', 3, [item('s1', 2), item('cf1', 2)]),
    pedido(3, 3, 'pendente', 'garcom', 4, [item('c3', 1, '[Ponto: Mal passado] [Farofa, Couve]'), item('b5', 2), item('e10', 1)]),
    pedido(4, 5, 'preparando', 'cliente', 9, [item('pe1', 1, '[Ponto: Ao ponto] [Molho vinagrete]'), item('pe7', 1), item('b15', 2, '[Sabor: Laranja]')]),
    pedido(5, 7, 'preparando', 'cliente', 11, [item('e1', 1), item('e13', 1), item('b17', 3)]),
    pedido(6, 9, 'pronto', 'garcom', 19, [item('c4', 1, '[Ponto: Ao ponto para mal] [Farofa de ovo, Banana frita]'), item('b16', 1, '[Sabor: Limão]')]),
    pedido(7, 11, 'pendente', 'cliente', 1, [item('e21', 2), item('b11', 2), item('e15', 1)]),
    pedido(8, 12, 'entregue', 'garcom', 35, [item('pe3', 2, '[Farofa]'), item('pe11', 1), item('b1', 3)]),
  ];
}

function comissoes(): Linha[] {
  const r = aleatorio(7);
  const linhas: Linha[] = [];
  const hoje = new Date();
  for (let d = 30; d >= 1; d--) {
    const dia = new Date(hoje); dia.setDate(hoje.getDate() - d);
    if (![0, 5, 6].includes(dia.getDay())) continue;
    const valor = Math.round((180 + r() * 260) * 100) / 100;
    const pessoas = 3 + Math.floor(r() * 2);
    linhas.push({ id: linhas.length + 1, data: dia.toISOString().slice(0, 10), valor_comissao: valor,
      num_funcionarios: pessoas, valor_por_funcionario: Math.round((valor / pessoas) * 100) / 100 });
  }
  return linhas;
}

function lancamentos(): Linha[] {
  const hoje = new Date();
  const dia = (d: number) => { const x = new Date(hoje); x.setDate(hoje.getDate() - d); return x.toISOString().slice(0, 10); };
  const base: [number, string, string, number][] = [];
  for (const semana of [0, 7, 14, 21, 28, 35]) {
    base.push([semana + 2, 'cmv_carnes', 'Compra de carnes do fim de semana', 3200 + (semana % 14) * 40]);
    base.push([semana + 2, 'cmv_bebidas', 'Reposição de bebidas', 980 + semana * 5]);
    base.push([semana + 3, 'cmv_hortifruti', 'Hortifrúti e mercearia', 420]);
    base.push([semana + 1, 'pes_salarios', 'Diárias da equipe', 1650]);
    base.push([semana + 3, 'ocu_gas', 'Carvão e gás', 310]);
  }
  base.push([10, 'ocu_aluguel', 'Aluguel do terreno', 2500], [40, 'ocu_aluguel', 'Aluguel do terreno', 2500]);
  base.push([12, 'ocu_energia', 'Conta de energia', 640], [12, 'ocu_internet', 'Internet', 120]);
  base.push([15, 'adm_contabilidade', 'Honorários do contador', 450], [20, 'com_eventos', 'Música ao vivo (domingo)', 400]);
  return base.map(([d, conta, descricao, valor], i) => ({ id: i + 1, data: dia(d), conta, descricao, valor }));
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
    case 'comissoes_dia': return comissoes();
    case 'lancamentos_financeiros': return lancamentos();
    case 'estoque': return estoque();
    case 'feedbacks': return [
      { id: 1, mensagem: 'A picanha estava ótima, mas a música estava alta demais.', criado_em: new Date(Date.now() - 3 * 864e5).toISOString(), lido: false },
      { id: 2, mensagem: 'Poderiam ter opção de suco sem açúcar.', criado_em: new Date(Date.now() - 6 * 864e5).toISOString(), lido: true },
      { id: 3, mensagem: 'Pedir pelo celular na mesa foi muito prático. Voltaremos!', criado_em: new Date(Date.now() - 1 * 864e5).toISOString(), lido: false },
      { id: 4, mensagem: 'Faltou sombra perto do espaço kids no domingo.', criado_em: new Date(Date.now() - 9 * 864e5).toISOString(), lido: true },
    ];
    case 'sessoes_mesa': return [
      { id: 'demo-7', mesa: 7, aberta_em: new Date(Date.now() - 20 * 60_000).toISOString(),
        expira_em: new Date(Date.now() + 160 * 60_000).toISOString(), ultima_voz_em: null, falas_na_sessao: 0, criada_por: 'qr' },
      { id: 'demo-5', mesa: 5, aberta_em: new Date(Date.now() - 35 * 60_000).toISOString(),
        expira_em: new Date(Date.now() + 145 * 60_000).toISOString(), ultima_voz_em: null, falas_na_sessao: 0, criada_por: 'qr' },
      { id: 'demo-11', mesa: 11, aberta_em: new Date(Date.now() - 6 * 60_000).toISOString(),
        expira_em: new Date(Date.now() + 174 * 60_000).toISOString(), ultima_voz_em: null, falas_na_sessao: 0, criada_por: 'qr' },
    ];
    default: return [];
  }
}
