




export function diaLocal(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(d);
}

const somarDias = (dia: string, n: number) => {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export interface Periodo {
  
  rotulo: string;
  
  inicio: string;
  fim: string;
}


export function semanasDoMes(ano: number, mes: number): Periodo[] {
  const primeiro = `${ano}-${String(mes).padStart(2, '0')}-01`;
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const ultimo = `${ano}-${String(mes).padStart(2, '0')}-${String(ultimoDia).padStart(2, '0')}`;

  const semanas: Periodo[] = [];
  let inicio = primeiro;
  while (inicio <= ultimo) {
    const diaDaSemana = new Date(`${inicio}T12:00:00Z`).getUTCDay(); 
    const ateDomingo = diaDaSemana === 0 ? 0 : 7 - diaDaSemana;
    const fimSemana = somarDias(inicio, ateDomingo);
    const fim = fimSemana > ultimo ? ultimo : fimSemana;
    semanas.push({ rotulo: `S${semanas.length + 1}`, inicio, fim });
    inicio = somarDias(fim, 1);
  }
  return semanas;
}

const dentro = (dia: string, p: Periodo) => dia >= p.inicio && dia <= p.fim;




export type GrupoDRE =
  | 'cmv' | 'pessoal' | 'ocupacao' | 'comercial' | 'administrativa'
  | 'depreciacao' | 'receita_financeira' | 'despesa_financeira' | 'ir' | null;

export type GrupoCaixa =
  | 'fornecedores' | 'pessoal' | 'operacionais' | 'financeiro_op' | 'ir'
  | 'investimento' | 'venda_ativo'
  | 'emprestimo_entrada' | 'emprestimo_saida' | 'aporte' | 'retirada' | null;

export interface Conta {
  id: string;
  nome: string;
  
  grupo: string;
  dre: GrupoDRE;
  caixa: GrupoCaixa;
}

export const CONTAS: readonly Conta[] = [
  
  { id: 'cmv_carnes', nome: 'Carnes', grupo: 'Custo da mercadoria (CMV)', dre: 'cmv', caixa: 'fornecedores' },
  { id: 'cmv_bebidas', nome: 'Bebidas', grupo: 'Custo da mercadoria (CMV)', dre: 'cmv', caixa: 'fornecedores' },
  { id: 'cmv_hortifruti', nome: 'Hortifruti e mercearia', grupo: 'Custo da mercadoria (CMV)', dre: 'cmv', caixa: 'fornecedores' },
  { id: 'cmv_descartaveis', nome: 'Descartáveis e embalagens', grupo: 'Custo da mercadoria (CMV)', dre: 'cmv', caixa: 'fornecedores' },
  { id: 'cmv_outros', nome: 'Outros insumos', grupo: 'Custo da mercadoria (CMV)', dre: 'cmv', caixa: 'fornecedores' },
  
  { id: 'pes_salarios', nome: 'Salários e diárias', grupo: 'Pessoal', dre: 'pessoal', caixa: 'pessoal' },
  { id: 'pes_encargos', nome: 'Encargos e benefícios', grupo: 'Pessoal', dre: 'pessoal', caixa: 'pessoal' },
  { id: 'pes_prolabore', nome: 'Pró-labore', grupo: 'Pessoal', dre: 'pessoal', caixa: 'pessoal' },
  
  { id: 'ocu_aluguel', nome: 'Aluguel', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  { id: 'ocu_energia', nome: 'Energia elétrica', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  { id: 'ocu_agua', nome: 'Água', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  { id: 'ocu_gas', nome: 'Gás e carvão', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  { id: 'ocu_internet', nome: 'Internet e telefone', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  { id: 'ocu_seguranca', nome: 'Segurança', grupo: 'Ocupação', dre: 'ocupacao', caixa: 'operacionais' },
  
  { id: 'com_marketing', nome: 'Marketing e divulgação', grupo: 'Comerciais', dre: 'comercial', caixa: 'operacionais' },
  { id: 'com_eventos', nome: 'Música e eventos', grupo: 'Comerciais', dre: 'comercial', caixa: 'operacionais' },
  
  { id: 'adm_contabilidade', nome: 'Contabilidade', grupo: 'Administrativas', dre: 'administrativa', caixa: 'operacionais' },
  { id: 'adm_sistemas', nome: 'Sistemas e assinaturas', grupo: 'Administrativas', dre: 'administrativa', caixa: 'operacionais' },
  { id: 'adm_manutencao', nome: 'Manutenção e reparos', grupo: 'Administrativas', dre: 'administrativa', caixa: 'operacionais' },
  { id: 'adm_limpeza', nome: 'Limpeza e higiene', grupo: 'Administrativas', dre: 'administrativa', caixa: 'operacionais' },
  { id: 'adm_outras', nome: 'Outras despesas', grupo: 'Administrativas', dre: 'administrativa', caixa: 'operacionais' },
  
  { id: 'dep_depreciacao', nome: 'Depreciação', grupo: 'Depreciação', dre: 'depreciacao', caixa: null },
  { id: 'fin_receitas', nome: 'Rendimentos e juros recebidos', grupo: 'Financeiro', dre: 'receita_financeira', caixa: 'financeiro_op' },
  { id: 'fin_despesas', nome: 'Juros e tarifas bancárias', grupo: 'Financeiro', dre: 'despesa_financeira', caixa: 'financeiro_op' },
  { id: 'trib_ir', nome: 'IR e CSLL (fora do Simples)', grupo: 'Tributos', dre: 'ir', caixa: 'ir' },
  
  { id: 'inv_equipamentos', nome: 'Compra de equipamentos e obras', grupo: 'Investimento', dre: null, caixa: 'investimento' },
  { id: 'inv_venda', nome: 'Venda de equipamentos', grupo: 'Investimento', dre: null, caixa: 'venda_ativo' },
  { id: 'fin_emprestimo_entrada', nome: 'Empréstimo recebido', grupo: 'Financiamento e sócios', dre: null, caixa: 'emprestimo_entrada' },
  { id: 'fin_emprestimo_pagamento', nome: 'Pagamento de empréstimo', grupo: 'Financiamento e sócios', dre: null, caixa: 'emprestimo_saida' },
  { id: 'soc_aporte', nome: 'Aporte dos sócios', grupo: 'Financiamento e sócios', dre: null, caixa: 'aporte' },
  { id: 'soc_retirada', nome: 'Retirada dos sócios', grupo: 'Financiamento e sócios', dre: null, caixa: 'retirada' },
];

export const contaPorId = (id: string) => CONTAS.find((c) => c.id === id);



export interface ItemVendido { preco: number; quantidade: number; setor?: string }
export interface Venda {
  criado_em: string;
  
  valor_total: number;
  taxa_servico_paga?: boolean | null;
  forma_pagamento?: string | null;
  itens?: ItemVendido[] | null;
}
export interface Lancamento { id?: number; data: string; conta: string; descricao?: string | null; valor: number }
export interface ComissaoDia { data: string; valor_comissao: number }


export interface Parametros {
  
  aliquota_simples: number;
  taxa_credito: number;
  taxa_debito: number;
  taxa_pix: number;
  
  data_inicial: string;
  caixa_inicial: number;
  imobilizado_inicial: number;
  emprestimos_inicial: number;
  capital_social: number;
}

export const PARAMETROS_PADRAO: Parametros = {
  aliquota_simples: 6,
  taxa_credito: 3.2,
  taxa_debito: 1.4,
  taxa_pix: 0,
  data_inicial: '2026-10-01',
  caixa_inicial: 0,
  imobilizado_inicial: 0,
  emprestimos_inicial: 0,
  capital_social: 0,
};




export const CHAVES_AUTO = [
  'comida', 'bebidas', 'balcao', 'ajuste_vendas', 'impostos', 'taxas_cartao', 'taxa_servico', 'comissao',
] as const;
export type ChaveAuto = (typeof CHAVES_AUTO)[number];


export interface Ajuste { chave: ChaveAuto; inicio: string; fim: string; valor: number }


export const chaveDoAjuste = (a: Pick<Ajuste, 'chave' | 'inicio' | 'fim'>) => `ajuste|${a.chave}|${a.inicio}|${a.fim}`;

export function lerAjuste(chave: string, valor: string): Ajuste | null {
  const [tipo, c, inicio, fim] = chave.split('|');
  if (tipo !== 'ajuste' || !(CHAVES_AUTO as readonly string[]).includes(c) || !inicio || !fim) return null;
  const v = Number(valor);
  return Number.isFinite(v) ? { chave: c as ChaveAuto, inicio, fim, valor: v } : null;
}



export type Tom = 'titulo' | 'grupo' | 'subtotal' | 'total' | 'linha' | 'percentual' | 'nota';


export interface Edicao { tipo: 'conta' | 'auto'; chave: string; sinal: 1 | -1 }

export interface Linha {
  rotulo: string;
  tom: Tom;
  
  valores: (number | null)[];
  
  auto?: boolean;
  
  dica?: string;
  
  edicao?: Edicao;
  
  manual?: boolean[];
}



const soma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const arred = (v: number) => Math.round(v * 100) / 100;

function vendasDe(vendas: Venda[], p: Periodo) {
  return vendas.filter((v) => dentro(diaLocal(v.criado_em), p));
}

function lancDe(lanc: Lancamento[], p: Periodo, filtro: (c: Conta) => boolean) {
  return soma(lanc
    .filter((l) => dentro(l.data, p))
    .filter((l) => { const c = contaPorId(l.conta); return c ? filtro(c) : false; })
    .map((l) => Number(l.valor) || 0));
}

const taxaDaForma = (forma: string | null | undefined, par: Parametros) => {
  const f = (forma ?? '').toLowerCase();
  if (f.includes('créd') || f.includes('cred')) return par.taxa_credito;
  if (f.includes('déb') || f.includes('deb')) return par.taxa_debito;
  if (f.includes('pix')) return par.taxa_pix;
  return 0;
};


function autosDoSistema(p: Periodo, vendas: Venda[], comissoes: ComissaoDia[], par: Parametros) {
  const vs = vendasDe(vendas, p);
  const receita = soma(vs.map((v) => Number(v.valor_total) || 0));

  
  
  const setor = { cozinha: 0, bar: 0, balcao: 0 };
  for (const v of vs) {
    for (const it of v.itens ?? []) {
      const s = (it.setor ?? 'cozinha') as keyof typeof setor;
      setor[s in setor ? s : 'cozinha'] += (Number(it.preco) || 0) * (Number(it.quantidade) || 0);
    }
  }
  const valores: Record<Exclude<ChaveAuto, 'impostos'>, number> = {
    comida: setor.cozinha,
    bebidas: setor.bar,
    balcao: setor.balcao,
    ajuste_vendas: receita - (setor.cozinha + setor.bar + setor.balcao),
    taxas_cartao: soma(vs.map((v) => {
      const pago = (Number(v.valor_total) || 0) * (v.taxa_servico_paga !== false ? 1.1 : 1);
      return pago * (taxaDaForma(v.forma_pagamento, par) / 100);
    })),
    taxa_servico: soma(vs.filter((v) => v.taxa_servico_paga !== false).map((v) => (Number(v.valor_total) || 0) * 0.1)),
    comissao: soma(comissoes.filter((c) => dentro(c.data, p)).map((c) => Number(c.valor_comissao) || 0)),
  };
  return { valores, vendas: vs.length };
}


function autosDoPeriodo(
  p: Periodo, vendas: Venda[], comissoes: ComissaoDia[], par: Parametros, ajustes: Ajuste[],
) {
  const { valores: base, vendas: nVendas } = autosDoSistema(p, vendas, comissoes, par);
  const v: Record<ChaveAuto, number> = { ...base, impostos: 0 };
  const cabem = ajustes.filter((a) => a.inicio >= p.inicio && a.fim <= p.fim);

  for (const a of cabem) {
    if (a.chave === 'impostos') continue;
    const semana: Periodo = { rotulo: '', inicio: a.inicio, fim: a.fim };
    v[a.chave] += a.valor - autosDoSistema(semana, vendas, comissoes, par).valores[a.chave];
  }
  const receita = v.comida + v.bebidas + v.balcao + v.ajuste_vendas;
  v.impostos = receita * (par.aliquota_simples / 100);
  for (const a of cabem) {
    if (a.chave !== 'impostos') continue;
    const semana: Periodo = { rotulo: '', inicio: a.inicio, fim: a.fim };
    const daSemana = autosDoPeriodo(semana, vendas, comissoes, par, ajustes.filter((x) => x.chave !== 'impostos'));
    v.impostos += a.valor - daSemana.receita * (par.aliquota_simples / 100);
  }
  return { ...v, receita, vendas: nVendas };
}


export function resultadoDoPeriodo(
  p: Periodo, vendas: Venda[], lanc: Lancamento[], comissoes: ComissaoDia[], par: Parametros,
  ajustes: Ajuste[] = [],
) {
  const a = autosDoPeriodo(p, vendas, comissoes, par, ajustes);
  
  
  
  const receitaVendas = a.receita;
  const taxaServico = a.taxa_servico;
  const receitaBruta = receitaVendas + taxaServico;
  const porSetor = { cozinha: a.comida, bar: a.bebidas, balcao: a.balcao };
  const ajusteVendas = a.ajuste_vendas;
  const impostos = a.impostos;
  const taxasCartao = a.taxas_cartao;
  const receitaLiquida = receitaBruta - impostos - taxasCartao;

  const porConta: Record<string, number> = {};
  for (const l of lanc) {
    if (dentro(l.data, p)) porConta[l.conta] = (porConta[l.conta] ?? 0) + (Number(l.valor) || 0);
  }

  const de = (g: GrupoDRE) => lancDe(lanc, p, (c) => c.dre === g);
  const cmv = de('cmv');
  const lucroBruto = receitaLiquida - cmv;
  
  
  const pessoal = de('pessoal');
  const ocupacao = de('ocupacao');
  const comercial = de('comercial');
  const administrativa = de('administrativa');
  const ebitda = lucroBruto - pessoal - ocupacao - comercial - administrativa;
  const depreciacao = de('depreciacao');
  const ebit = ebitda - depreciacao;
  const resultadoFinanceiro = de('receita_financeira') - de('despesa_financeira');
  const lair = ebit + resultadoFinanceiro;
  const ir = de('ir');
  const lucroLiquido = lair - ir;

  return {
    receitaBruta, receitaVendas, porSetor, ajusteVendas, impostos, taxasCartao, receitaLiquida,
    cmv, lucroBruto, pessoal, ocupacao, comercial, administrativa, ebitda, depreciacao, ebit,
    receitaFinanceira: de('receita_financeira'), despesaFinanceira: de('despesa_financeira'),
    resultadoFinanceiro, lair, ir, lucroLiquido,
    taxaServico, comissaoRepassada: a.comissao, porConta,
    vendas: a.vendas,
  };
}

type Resultado = ReturnType<typeof resultadoDoPeriodo>;

const pct = (a: number, b: number) => (b ? (a / b) * 100 : null);


function construtor(rs: Resultado[], periodos: Periodo[], ajustes: Ajuste[]) {
  const col = (f: (r: Resultado, i: number) => number | null) => rs.map((r, i) => {
    const v = f(r, i);
    return v === null ? null : arred(v);
  });
  
  const auto = (rotulo: string, chave: ChaveAuto, sinal: 1 | -1, f: (r: Resultado) => number, dica?: string): Linha => ({
    rotulo, tom: 'linha', valores: col((r) => sinal * f(r)), auto: true, dica,
    edicao: { tipo: 'auto', chave, sinal },
    manual: periodos.map((p) => ajustes.some((a) => a.chave === chave && a.inicio === p.inicio && a.fim === p.fim)),
  });
  
  const conta = (id: string, sinal: 1 | -1, rotulo?: string, dica?: string): Linha => ({
    rotulo: rotulo ?? contaPorId(id)?.nome ?? id, tom: 'linha', dica,
    valores: col((r) => sinal * (r.porConta[id] ?? 0)),
    edicao: { tipo: 'conta', chave: id, sinal },
  });
  
  const grupo = (rotulo: string, g: GrupoDRE, f: (r: Resultado) => number): Linha[] => [
    { rotulo, tom: 'grupo', valores: col((r) => -f(r)) },
    ...CONTAS.filter((c) => c.dre === g).map((c) => conta(c.id, -1)),
  ];
  return { col, auto, conta, grupo };
}


export function montarDRE(rs: Resultado[], periodos: Periodo[], ajustes: Ajuste[] = []): Linha[] {
  const { col, auto, conta, grupo } = construtor(rs, periodos, ajustes);
  return [
    { rotulo: 'Receita bruta', tom: 'subtotal', valores: col((r) => r.receitaBruta), auto: true, dica: 'Vendas fechadas no caixa mais os 10%' },
    auto('Comida', 'comida', 1, (r) => r.porSetor.cozinha),
    auto('Bebidas', 'bebidas', 1, (r) => r.porSetor.bar),
    auto('Balcão (guloseimas)', 'balcao', 1, (r) => r.porSetor.balcao),
    auto('Ajustes e descontos', 'ajuste_vendas', 1, (r) => r.ajusteVendas, 'Diferença entre o valor fechado e a soma dos itens'),
    auto('Taxa de serviço (10%)', 'taxa_servico', 1, (r) => r.taxaServico, 'Cobrada dos clientes; o repasse à equipe entra em Salários e diárias'),
    auto('(−) Impostos sobre a venda', 'impostos', -1, (r) => r.impostos, 'Alíquota do Simples sobre as vendas, sem os 10%'),
    auto('(−) Taxas de cartão e PIX', 'taxas_cartao', -1, (r) => r.taxasCartao, 'Pela forma de pagamento de cada venda'),
    { rotulo: 'Receita líquida', tom: 'subtotal', valores: col((r) => r.receitaLiquida) },
    ...grupo('(−) Custo da mercadoria (CMV)', 'cmv', (r) => r.cmv),
    { rotulo: 'Lucro bruto', tom: 'subtotal', valores: col((r) => r.lucroBruto) },
    { rotulo: 'Margem bruta', tom: 'percentual', valores: col((r) => pct(r.lucroBruto, r.receitaLiquida)) },
    { rotulo: 'CMV sobre a receita', tom: 'percentual', valores: col((r) => pct(r.cmv, r.receitaLiquida)) },
    ...grupo('(−) Pessoal', 'pessoal', (r) => r.pessoal),
    ...grupo('(−) Ocupação', 'ocupacao', (r) => r.ocupacao),
    ...grupo('(−) Comerciais', 'comercial', (r) => r.comercial),
    ...grupo('(−) Administrativas', 'administrativa', (r) => r.administrativa),
    { rotulo: 'EBITDA', tom: 'subtotal', valores: col((r) => r.ebitda) },
    { rotulo: 'Margem EBITDA', tom: 'percentual', valores: col((r) => pct(r.ebitda, r.receitaLiquida)) },
    conta('dep_depreciacao', -1, '(−) Depreciação', 'Desgaste dos equipamentos; não sai do caixa'),
    { rotulo: 'Lucro operacional (EBIT)', tom: 'subtotal', valores: col((r) => r.ebit) },
    { rotulo: '(+/−) Resultado financeiro', tom: 'grupo', valores: col((r) => r.resultadoFinanceiro) },
    conta('fin_receitas', 1),
    conta('fin_despesas', -1),
    { rotulo: 'Lucro antes do IR', tom: 'subtotal', valores: col((r) => r.lair) },
    conta('trib_ir', -1, '(−) IR e CSLL', 'Só se houver fora do Simples'),
    { rotulo: 'Lucro líquido', tom: 'total', valores: col((r) => r.lucroLiquido) },
    { rotulo: 'Margem líquida', tom: 'percentual', valores: col((r) => pct(r.lucroLiquido, r.receitaLiquida)) },
  ];
}


export function caixaDoPeriodo(p: Periodo, r: Resultado, lanc: Lancamento[]) {
  const de = (g: GrupoCaixa) => lancDe(lanc, p, (c) => c.caixa === g);
  const recebimentos = r.receitaBruta; 
  const operacional = recebimentos - r.taxasCartao - r.impostos
    - de('fornecedores') - de('pessoal') - de('operacionais')
    + r.receitaFinanceira - r.despesaFinanceira - de('ir');
  const investimento = de('venda_ativo') - de('investimento');
  const financiamento = de('emprestimo_entrada') - de('emprestimo_saida') + de('aporte') - de('retirada');
  return {
    recebimentos, fornecedores: de('fornecedores'), pessoal: de('pessoal'), operacionais: de('operacionais'),
    ir: de('ir'), operacional,
    compraAtivos: de('investimento'), vendaAtivos: de('venda_ativo'), investimento,
    emprestimoEntrada: de('emprestimo_entrada'), emprestimoSaida: de('emprestimo_saida'),
    aporte: de('aporte'), retirada: de('retirada'), financiamento,
    variacao: operacional + investimento + financiamento,
  };
}

type Caixa = ReturnType<typeof caixaDoPeriodo>;


export function saldoAntes(
  dia: string, vendas: Venda[], lanc: Lancamento[], comissoes: ComissaoDia[], par: Parametros,
  ajustes: Ajuste[] = [],
) {
  if (dia <= par.data_inicial) return par.caixa_inicial;
  const p: Periodo = { rotulo: '', inicio: par.data_inicial, fim: somarDias(dia, -1) };
  const r = resultadoDoPeriodo(p, vendas, lanc, comissoes, par, ajustes);
  return par.caixa_inicial + caixaDoPeriodo(p, r, lanc).variacao;
}

const DICA_NO_DRE = 'Some das contas — altere no DRE';

export function montarDFC(
  rs: Resultado[], cs: Caixa[], saldosIniciais: number[], periodos: Periodo[], ajustes: Ajuste[] = [],
): Linha[] {
  const { auto, conta } = construtor(rs, periodos, ajustes);
  const col = (f: (r: Resultado, c: Caixa, i: number) => number) => rs.map((r, i) => arred(f(r, cs[i], i)));
  return [
    { rotulo: 'Atividades operacionais', tom: 'titulo', valores: rs.map(() => null) },
    { rotulo: 'Recebimento de vendas', tom: 'linha', valores: col((r) => r.receitaVendas), auto: true, dica: 'Vendas sem os 10% — altere por setor no DRE' },
    auto('Taxa de serviço recebida (10%)', 'taxa_servico', 1, (r) => r.taxaServico),
    auto('(−) Taxas de cartão e PIX', 'taxas_cartao', -1, (r) => r.taxasCartao),
    auto('(−) Impostos sobre a venda', 'impostos', -1, (r) => r.impostos),
    { rotulo: '(−) Fornecedores (CMV)', tom: 'linha', valores: col((_, c) => -c.fornecedores), dica: DICA_NO_DRE },
    { rotulo: '(−) Pessoal', tom: 'linha', valores: col((_, c) => -c.pessoal), dica: DICA_NO_DRE },
    { rotulo: '(−) Despesas operacionais', tom: 'linha', valores: col((_, c) => -c.operacionais), dica: 'Ocupação, comerciais e administrativas — altere no DRE' },
    { rotulo: '(+/−) Financeiro', tom: 'linha', valores: col((r) => r.receitaFinanceira - r.despesaFinanceira), dica: DICA_NO_DRE },
    conta('trib_ir', -1, '(−) IR e CSLL pagos'),
    { rotulo: 'Caixa das operações', tom: 'subtotal', valores: col((_, c) => c.operacional) },
    { rotulo: 'Atividades de investimento', tom: 'titulo', valores: rs.map(() => null) },
    conta('inv_equipamentos', -1, '(−) Equipamentos e obras'),
    conta('inv_venda', 1, 'Venda de equipamentos'),
    { rotulo: 'Caixa de investimento', tom: 'subtotal', valores: col((_, c) => c.investimento) },
    { rotulo: 'Atividades de financiamento', tom: 'titulo', valores: rs.map(() => null) },
    conta('fin_emprestimo_entrada', 1, 'Empréstimos recebidos'),
    conta('fin_emprestimo_pagamento', -1, '(−) Pagamento de empréstimos'),
    conta('soc_aporte', 1, 'Aportes dos sócios'),
    conta('soc_retirada', -1, '(−) Retiradas dos sócios'),
    { rotulo: 'Caixa de financiamento', tom: 'subtotal', valores: col((_, c) => c.financiamento) },
    { rotulo: 'Variação do caixa', tom: 'subtotal', valores: col((_, c) => c.variacao) },
    { rotulo: 'Saldo inicial', tom: 'linha', valores: col((_, __, i) => saldosIniciais[i]) },
    { rotulo: 'Saldo final', tom: 'total', valores: col((_, c, i) => saldosIniciais[i] + c.variacao) },
  ];
}


export function montarBalanco(
  periodos: Periodo[], vendas: Venda[], lanc: Lancamento[], comissoes: ComissaoDia[],
  par: Parametros, estoqueAtual: number, ajustes: Ajuste[] = [],
): Linha[] {
  const hoje = diaLocal(new Date());
  const acumulado = periodos.map((p) => {
    const ate: Periodo = { rotulo: '', inicio: par.data_inicial, fim: p.fim };
    const r = resultadoDoPeriodo(ate, vendas, lanc, comissoes, par, ajustes);
    const c = caixaDoPeriodo(ate, r, lanc);
    const caixa = par.caixa_inicial + c.variacao;
    
    const estoque = p.fim >= hoje ? estoqueAtual : 0;
    const imobilizado = par.imobilizado_inicial + c.compraAtivos - c.vendaAtivos - r.depreciacao;
    const emprestimos = par.emprestimos_inicial + c.emprestimoEntrada - c.emprestimoSaida;
    const lucrosAcumulados = r.lucroLiquido;
    const capital = par.capital_social + c.aporte - c.retirada;
    const abertura = par.caixa_inicial + par.imobilizado_inicial - par.emprestimos_inicial - par.capital_social;
    const ativo = caixa + estoque + imobilizado;
    const passivo = emprestimos;
    const pl = capital + abertura + lucrosAcumulados + estoque;
    return {
      caixa, estoque, imobilizado, ativo, emprestimos, passivo,
      capital, abertura, lucrosAcumulados, pl, diferenca: ativo - passivo - pl,
    };
  });
  const col = (f: (a: (typeof acumulado)[number]) => number) => acumulado.map((a) => arred(f(a)));
  return [
    { rotulo: 'Ativo', tom: 'titulo', valores: periodos.map(() => null) },
    { rotulo: 'Caixa e bancos', tom: 'linha', valores: col((a) => a.caixa), dica: 'Saldo final do fluxo de caixa' },
    { rotulo: 'Estoques', tom: 'linha', valores: col((a) => a.estoque), auto: true, dica: 'Valor de hoje na aba Estoque — sem histórico' },
    { rotulo: 'Imobilizado líquido', tom: 'linha', valores: col((a) => a.imobilizado), dica: 'Inicial + compras − vendas − depreciação' },
    { rotulo: 'Total do ativo', tom: 'subtotal', valores: col((a) => a.ativo) },
    { rotulo: 'Passivo', tom: 'titulo', valores: periodos.map(() => null) },
    { rotulo: 'Empréstimos e financiamentos', tom: 'linha', valores: col((a) => a.emprestimos) },
    { rotulo: 'Total do passivo', tom: 'subtotal', valores: col((a) => a.passivo) },
    { rotulo: 'Patrimônio líquido', tom: 'titulo', valores: periodos.map(() => null) },
    { rotulo: 'Capital social (com aportes e retiradas)', tom: 'linha', valores: col((a) => a.capital) },
    { rotulo: 'Saldo de abertura', tom: 'linha', valores: col((a) => a.abertura), dica: 'Caixa + imobilizado − empréstimos − capital, na data inicial' },
    { rotulo: 'Lucros acumulados', tom: 'linha', valores: col((a) => a.lucrosAcumulados), dica: 'Lucro líquido desde a data inicial' },
    { rotulo: 'Ajuste de estoque', tom: 'linha', valores: col((a) => a.estoque), auto: true, dica: 'Compra já virou custo; o que sobrou na prateleira devolve resultado' },
    { rotulo: 'Total do patrimônio líquido', tom: 'subtotal', valores: col((a) => a.pl) },
    { rotulo: 'Passivo + PL', tom: 'total', valores: col((a) => a.passivo + a.pl) },
    { rotulo: 'Conferência (deve ser zero)', tom: 'nota', valores: col((a) => a.diferenca), dica: 'Ativo − passivo − PL' },
  ];
}


export function demonstrativosDoMes(
  ano: number, mes: number, vendas: Venda[], lanc: Lancamento[], comissoes: ComissaoDia[],
  par: Parametros, estoqueAtual: number, ajustes: Ajuste[] = [],
) {
  const semanas = semanasDoMes(ano, mes);
  const periodos: Periodo[] = [
    ...semanas,
    { rotulo: 'Mês', inicio: semanas[0].inicio, fim: semanas[semanas.length - 1].fim },
  ];
  const rs = periodos.map((p) => resultadoDoPeriodo(p, vendas, lanc, comissoes, par, ajustes));
  const cs = periodos.map((p, i) => caixaDoPeriodo(p, rs[i], lanc));
  const saldosIniciais = periodos.map((p) => saldoAntes(p.inicio, vendas, lanc, comissoes, par, ajustes));
  return {
    periodos,
    dre: montarDRE(rs, periodos, ajustes),
    dfc: montarDFC(rs, cs, saldosIniciais, periodos, ajustes),
    balanco: montarBalanco(periodos, vendas, lanc, comissoes, par, estoqueAtual, ajustes),
  };
}
