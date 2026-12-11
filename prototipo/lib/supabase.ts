/**
 * Banco de dados SIMULADO do protótipo.
 *
 * Mesma interface usada pelas telas (from/select/insert/update/delete,
 * filtros, auth e canais em tempo real), mas os dados ficam no navegador
 * (localStorage). Abas abertas no mesmo navegador conversam entre si por
 * BroadcastChannel — o pedido lançado no app do garçom aparece no monitor da
 * cozinha aberto em outra aba.
 *
 * Na versão final, este arquivo é trocado pelo cliente do banco de dados real.
 */
import { dadosIniciais } from './dados-exemplo';

type Linha = Record<string, any>;
type Dados = any[] & Record<string, any>;
type Resultado = { data: Dados; error: any; count?: number | null };

const PREFIXO = 'prototipo-rancho:';
const isBrowser = typeof window !== 'undefined';
const canal: BroadcastChannel | null =
  isBrowser && 'BroadcastChannel' in window ? new BroadcastChannel('prototipo-rancho') : null;

function ler(tabela: string): Linha[] {
  if (!isBrowser) return [];
  try {
    const bruto = localStorage.getItem(PREFIXO + tabela);
    if (bruto) return JSON.parse(bruto);
  } catch { /* armazenamento indisponível */ }
  const inicial = dadosIniciais(tabela);
  gravar(tabela, inicial, false);
  return inicial;
}

function gravar(tabela: string, linhas: Linha[], avisar = true, evento = 'UPDATE', nova?: Linha) {
  if (!isBrowser) return;
  try { localStorage.setItem(PREFIXO + tabela, JSON.stringify(linhas)); } catch { /* cheio */ }
  if (avisar) emitir({ tabela, evento, nova });
}

/* ---------------- tempo real ---------------- */
type Ouvinte = { tabela: string; evento: string; cb: (p: any) => void };
const ouvintes = new Set<Ouvinte>();
function emitir(msg: { tabela: string; evento: string; nova?: Linha }, local = true) {
  ouvintes.forEach((o) => {
    if (o.tabela === msg.tabela && (o.evento === '*' || o.evento === msg.evento)) {
      o.cb({ eventType: msg.evento, new: msg.nova ?? {}, old: {} });
    }
  });
  if (local && canal) canal.postMessage(msg);
}
canal?.addEventListener('message', (e) => emitir(e.data, false));

class Canal {
  private meus: Ouvinte[] = [];
  on(_tipo: string, filtro: { event: string; table: string; schema?: string }, cb: (p: any) => void) {
    const o = { tabela: filtro.table, evento: filtro.event, cb };
    this.meus.push(o);
    return this;
  }
  subscribe() { this.meus.forEach((o) => ouvintes.add(o)); return this; }
  unsubscribe() { this.meus.forEach((o) => ouvintes.delete(o)); }
}

/* ---------------- consultas ---------------- */
let proximoId = Date.now();
const novoId = () => ++proximoId;

class Consulta implements PromiseLike<Resultado> {
  private filtros: ((l: Linha) => boolean)[] = [];
  private ordem: { col: string; asc: boolean }[] = [];
  private limite?: number;
  private op: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private valores: any;
  private conflito?: string;
  private um: 'single' | 'maybe' | null = null;
  private contar = false;
  private soCabecalho = false;

  constructor(private tabela: string) {}

  select(_cols?: string, opts?: { count?: string; head?: boolean }) {
    if (this.op === 'select') this.op = 'select';
    if (opts?.count) this.contar = true;
    if (opts?.head) this.soCabecalho = true;
    return this;
  }
  insert(v: any) { this.op = 'insert'; this.valores = v; return this; }
  update(v: any) { this.op = 'update'; this.valores = v; return this; }
  upsert(v: any, o?: { onConflict?: string }) { this.op = 'upsert'; this.valores = v; this.conflito = o?.onConflict ?? 'id'; return this; }
  delete() { this.op = 'delete'; return this; }

  eq(c: string, v: any) { this.filtros.push((l) => l[c] === v); return this; }
  neq(c: string, v: any) { this.filtros.push((l) => l[c] !== v); return this; }
  gt(c: string, v: any) { this.filtros.push((l) => l[c] > v); return this; }
  gte(c: string, v: any) { this.filtros.push((l) => l[c] >= v); return this; }
  lt(c: string, v: any) { this.filtros.push((l) => l[c] < v); return this; }
  lte(c: string, v: any) { this.filtros.push((l) => l[c] <= v); return this; }
  in(c: string, vs: any[]) { this.filtros.push((l) => vs.includes(l[c])); return this; }
  is(c: string, v: any) { this.filtros.push((l) => (l[c] ?? null) === v); return this; }
  not(c: string, opr: string, v: any) {
    this.filtros.push((l) => (opr === 'is' ? (l[c] ?? null) !== v : l[c] !== v));
    return this;
  }
  match(obj: Linha) { Object.entries(obj).forEach(([c, v]) => this.eq(c, v)); return this; }
  order(c: string, o?: { ascending?: boolean }) { this.ordem.push({ col: c, asc: o?.ascending !== false }); return this; }
  limit(n: number) { this.limite = n; return this; }
  single() { this.um = 'single'; return this; }
  maybeSingle() { this.um = 'maybe'; return this; }

  private executar(): Resultado {
    const todas = ler(this.tabela);
    const passa = (l: Linha) => this.filtros.every((f) => f(l));
    let saida: Linha[] = [];
    const agora = new Date().toISOString();

    if (this.op === 'select') {
      saida = todas.filter(passa);
      for (const { col, asc } of [...this.ordem].reverse()) {
        saida.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (asc ? 1 : -1));
      }
      if (this.limite !== undefined) saida = saida.slice(0, this.limite);
    } else if (this.op === 'insert' || this.op === 'upsert') {
      const lista = (Array.isArray(this.valores) ? this.valores : [this.valores]).map((v: Linha) => ({ ...v }));
      for (const v of lista) {
        const chave = this.conflito ?? 'id';
        const i = this.op === 'upsert' ? todas.findIndex((l) => l[chave] === v[chave]) : -1;
        if (i >= 0) {
          todas[i] = { ...todas[i], ...v };
          saida.push(todas[i]);
        } else {
          const linha = { id: v.id ?? novoId(), created_at: agora, criado_em: agora, ...v };
          todas.push(linha);
          saida.push(linha);
        }
      }
      gravar(this.tabela, todas, true, 'INSERT', saida[0]);
    } else if (this.op === 'update') {
      todas.forEach((l, i) => { if (passa(l)) { todas[i] = { ...l, ...this.valores }; saida.push(todas[i]); } });
      gravar(this.tabela, todas, true, 'UPDATE', saida[0]);
    } else if (this.op === 'delete') {
      const ficam = todas.filter((l) => !passa(l));
      saida = todas.filter(passa);
      gravar(this.tabela, ficam, true, 'DELETE');
    }

    const count = this.contar ? saida.length : null;
    if (this.soCabecalho) return { data: null as unknown as Dados, error: null, count };
    if (this.um) {
      if (saida.length === 0 && this.um === 'single') return { data: null as unknown as Dados, error: { message: 'Nenhuma linha' }, count };
      return { data: (saida[0] ?? null) as unknown as Dados, error: null, count };
    }
    return { data: saida as Dados, error: null, count };
  }

  then<A = Resultado, B = never>(ok?: ((v: Resultado) => A | PromiseLike<A>) | null, erro?: ((e: any) => B | PromiseLike<B>) | null) {
    return Promise.resolve().then(() => this.executar()).then(ok, erro);
  }
}

/* ---------------- autenticação de demonstração ---------------- */
const CHAVE_SESSAO = PREFIXO + 'sessao';
type Sessao = { access_token: string; user: { id: string; email: string } };
const ouvintesAuth = new Set<(ev: string, s: Sessao | null) => void>();

const CHAVE_SAIU = PREFIXO + 'saiu';
const SESSAO_DEMO: Sessao = { access_token: 'demo', user: { id: 'demo', email: 'demonstracao@prototipo' } };

/** Protótipo: já começa logado, para as telas internas abrirem direto. "Sair" leva ao login. */
function sessaoGuardada(): Sessao | null {
  if (!isBrowser) return null;
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null');
    if (s) return s;
    return localStorage.getItem(CHAVE_SAIU) ? null : SESSAO_DEMO;
  } catch { return SESSAO_DEMO; }
}

const auth = {
  async getSession() { return { data: { session: sessaoGuardada() }, error: null }; },
  async getUser() { return { data: { user: sessaoGuardada()?.user ?? null }, error: null }; },
  onAuthStateChange(cb: (ev: string, s: any) => void) {
    ouvintesAuth.add(cb);
    return { data: { subscription: { unsubscribe: () => { ouvintesAuth.delete(cb); } } } };
  },
  /** Protótipo: qualquer e-mail e senha entram. */
  async signInWithPassword({ email }: { email: string; password: string }) {
    const s: Sessao = { access_token: 'demo', user: { id: 'demo', email: email || 'demo@exemplo.com' } };
    try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify(s)); localStorage.removeItem(CHAVE_SAIU); } catch { /* */ }
    ouvintesAuth.forEach((cb) => cb('SIGNED_IN', s));
    return { data: { session: s, user: s.user }, error: null };
  },
  async signOut() {
    try { localStorage.removeItem(CHAVE_SESSAO); localStorage.setItem(CHAVE_SAIU, '1'); } catch { /* */ }
    ouvintesAuth.forEach((cb) => cb('SIGNED_OUT', null));
    return { error: null };
  },
};

export const supabase = {
  from: (tabela: string) => new Consulta(tabela),
  channel: (_nome: string) => new Canal(),
  removeChannel: (c: Canal) => { c.unsubscribe(); return Promise.resolve('ok'); },
  auth,
};

/** Acesso direto às tabelas simuladas, usado pela API simulada. */
export const bancoDemo = {
  ler,
  gravar: (tabela: string, linhas: Linha[], evento = 'UPDATE', nova?: Linha) => gravar(tabela, linhas, true, evento, nova),
  novoId,
  reiniciar() {
    if (!isBrowser) return;
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO)).forEach((k) => localStorage.removeItem(k));
  },
};
