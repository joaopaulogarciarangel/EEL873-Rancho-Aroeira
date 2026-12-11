'use client';


import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Landmark, Download, Save, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  PARAMETROS_PADRAO, chaveDoAjuste, demonstrativosDoMes, diaLocal, lerAjuste,
  type Ajuste, type ChaveAuto, type ComissaoDia, type Lancamento, type Linha, type Parametros,
  type Periodo, type Venda,
} from '@/lib/financeiro';

type Visao = 'dre' | 'dfc' | 'balanco' | 'parametros';

const VISOES: { id: Visao; rotulo: string }[] = [
  { id: 'dre', rotulo: 'DRE' },
  { id: 'dfc', rotulo: 'Fluxo de caixa' },
  { id: 'balanco', rotulo: 'Balanço' },
  { id: 'parametros', rotulo: 'Parâmetros' },
];

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho',
  'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const diaCurto = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;


function lerValor(texto: string): number | null | 'invalido' {
  const t = texto.replace(/[R$\s]/g, '');
  if (!t) return null;
  const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t);
  return Number.isFinite(n) ? n : 'invalido';
}


const CAMPOS_PARAMETROS: { chave: keyof Parametros; rotulo: string; tipo: 'pct' | 'brl' | 'data'; dica: string }[] = [
  { chave: 'aliquota_simples', rotulo: 'Alíquota do Simples (%)', tipo: 'pct', dica: 'Efetiva sobre a receita. Pergunte ao contador.' },
  { chave: 'taxa_credito', rotulo: 'Taxa da maquininha — crédito (%)', tipo: 'pct', dica: 'Sobre o valor pago, com os 10%.' },
  { chave: 'taxa_debito', rotulo: 'Taxa da maquininha — débito (%)', tipo: 'pct', dica: '' },
  { chave: 'taxa_pix', rotulo: 'Taxa do PIX (%)', tipo: 'pct', dica: 'Zero se o PIX cai direto na conta.' },
  { chave: 'data_inicial', rotulo: 'Início do acompanhamento', tipo: 'data', dica: 'Saldos abaixo são deste dia; nada antes dele conta.' },
  { chave: 'caixa_inicial', rotulo: 'Caixa e bancos nesse dia (R$)', tipo: 'brl', dica: '' },
  { chave: 'imobilizado_inicial', rotulo: 'Equipamentos e obras nesse dia (R$)', tipo: 'brl', dica: 'Chapa, pedras, freezers, mesas, reforma.' },
  { chave: 'emprestimos_inicial', rotulo: 'Empréstimos em aberto nesse dia (R$)', tipo: 'brl', dica: '' },
  { chave: 'capital_social', rotulo: 'Capital social (R$)', tipo: 'brl', dica: 'O que os sócios colocaram na empresa.' },
];

type Carga =
  | { tipo: 'ok'; lancamentos: Lancamento[]; parametros: Parametros; ajustes: Ajuste[] }
  | { tipo: 'sem-tabela' }
  | { tipo: 'erro' };


async function buscarFinanceiro(): Promise<Carga> {
  const [l, p] = await Promise.all([
    supabase.from('lancamentos_financeiros').select('*').order('data', { ascending: false }),
    supabase.from('parametros_financeiros').select('*'),
  ]);
  
  if (l.error?.code === '42P01' || p.error?.code === '42P01') return { tipo: 'sem-tabela' };
  if (l.error || p.error) return { tipo: 'erro' };
  const lidos: Record<string, string | number> = {};
  const ajustes: Ajuste[] = [];
  for (const { chave, valor } of p.data ?? []) {
    const ajuste = lerAjuste(chave, valor);
    if (ajuste) { ajustes.push(ajuste); continue; }
    if (!(chave in PARAMETROS_PADRAO)) continue;
    lidos[chave] = chave === 'data_inicial' ? String(valor) : Number(valor);
  }
  return {
    tipo: 'ok',
    lancamentos: (l.data ?? []).map((x) => ({ ...x, valor: Number(x.valor) })),
    parametros: { ...PARAMETROS_PADRAO, ...lidos },
    ajustes,
  };
}

interface Props {
  vendas: Venda[];
  comissoesDia: Record<string, ComissaoDia>;
  estoque: { quantidade_atual?: number | null; custo_unitario?: number | null }[];
}

export default function AbaFinanceiro({ vendas, comissoesDia, estoque }: Props) {
  const hoje = diaLocal(new Date());
  const [ano, setAno] = useState(Number(hoje.slice(0, 4)));
  const [mes, setMes] = useState(Number(hoje.slice(5, 7)));
  const [visao, setVisao] = useState<Visao>('dre');

  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [ajustes, setAjustes] = useState<Ajuste[]>([]);
  const [parametros, setParametros] = useState<Parametros>(PARAMETROS_PADRAO);
  const [rascunhoParametros, setRascunhoParametros] = useState<Record<string, string>>({});
  const [faltaMigracao, setFaltaMigracao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const aplicar = useCallback((r: Carga) => {
    if (r.tipo === 'sem-tabela') { setFaltaMigracao(true); return; }
    if (r.tipo === 'erro') { setErro('Não foi possível carregar os dados do financeiro.'); return; }
    setFaltaMigracao(false);
    setLancamentos(r.lancamentos);
    setAjustes(r.ajustes);
    setParametros(r.parametros);
    setRascunhoParametros(Object.fromEntries(Object.entries(r.parametros).map(([k, v]) => [k, String(v)])));
  }, []);

  const carregar = useCallback(() => buscarFinanceiro().then(aplicar), [aplicar]);

  useEffect(() => {
    let vivo = true;
    buscarFinanceiro().then((r) => { if (vivo) aplicar(r); });
    return () => { vivo = false; };
  }, [aplicar]);

  const valorEstoque = useMemo(
    () => estoque.reduce((s, e) => s + (Number(e.quantidade_atual) || 0) * (Number(e.custo_unitario) || 0), 0),
    [estoque],
  );

  const comissoes = useMemo(() => Object.values(comissoesDia), [comissoesDia]);

  const dem = useMemo(
    () => demonstrativosDoMes(ano, mes, vendas, lancamentos, comissoes, parametros, valorEstoque, ajustes),
    [ano, mes, vendas, lancamentos, comissoes, parametros, valorEstoque, ajustes],
  );

  const mudarMes = (delta: number) => {
    const d = new Date(Date.UTC(ano, mes - 1 + delta, 1));
    setAno(d.getUTCFullYear());
    setMes(d.getUTCMonth() + 1);
  };

  
  const salvarCelula = async (linha: Linha, p: Periodo, texto: string): Promise<boolean> => {
    if (!linha.edicao) return false;
    const lido = lerValor(texto);
    if (lido === 'invalido') { setErro(`"${texto}" não é um valor. Use, por exemplo, 1.250,00.`); return false; }
    const { tipo, chave, sinal } = linha.edicao;
    setSalvando(true); setErro(null);
    let falhou = false;

    if (tipo === 'conta') {
      
      const del = await supabase.from('lancamentos_financeiros').delete()
        .eq('conta', chave).gte('data', p.inicio).lte('data', p.fim);
      falhou = Boolean(del.error);
      const valor = lido === null ? 0 : Math.abs(lido);
      if (!falhou && valor > 0) {
        const ins = await supabase.from('lancamentos_financeiros').insert({
          data: p.inicio, conta: chave, valor, descricao: 'Digitado no demonstrativo',
        });
        falhou = Boolean(ins.error);
      }
    } else {
      const k = chaveDoAjuste({ chave: chave as ChaveAuto, inicio: p.inicio, fim: p.fim });
      if (lido === null) {
        falhou = Boolean((await supabase.from('parametros_financeiros').delete().eq('chave', k)).error);
      } else {
        
        const valor = sinal === -1 ? Math.abs(lido) : lido;
        falhou = Boolean((await supabase.from('parametros_financeiros')
          .upsert({ chave: k, valor: String(valor) }, { onConflict: 'chave' })).error);
      }
    }

    setSalvando(false);
    if (falhou) { setErro('Não foi possível salvar. Confira a conexão e tente de novo.'); return false; }
    await carregar();
    return true;
  };

  const salvarParametros = async () => {
    setSalvando(true); setErro(null);
    const linhas = CAMPOS_PARAMETROS.map(({ chave, tipo }) => {
      const cru = (rascunhoParametros[chave] ?? '').trim();
      const valor = tipo === 'data' ? cru : String(Number(cru.replace(',', '.')) || 0);
      return { chave, valor };
    });
    const { error } = await supabase.from('parametros_financeiros').upsert(linhas, { onConflict: 'chave' });
    setSalvando(false);
    if (error) { setErro('Não foi possível salvar os parâmetros.'); return; }
    void carregar();
  };

  const exportarCSV = () => {
    const linhas = visao === 'dfc' ? dem.dfc : visao === 'balanco' ? dem.balanco : dem.dre;
    const cab = ['Conta', ...dem.periodos.map((p) => `${p.rotulo} (${diaCurto(p.inicio)}–${diaCurto(p.fim)})`)];
    const corpo = linhas.map((l) => [l.rotulo, ...l.valores.map((v) => (v === null ? '' : String(v).replace('.', ',')))]);
    const csv = '﻿' + [cab, ...corpo].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${visao}-${ano}-${String(mes).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const podeEditar = !faltaMigracao && !salvando;

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-4 md:p-6 shadow-sm space-y-5">
      
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="bg-orange-50 rounded-xl p-2.5"><Landmark className="w-6 h-6 text-orange-600" /></div>
          <div>
            <h3 className="font-black text-xl text-gray-900">Demonstrativos financeiros</h3>
            <p className="text-sm text-gray-500 max-w-2xl">
              Por semana (segunda a domingo), com o resultado do mês. <b className="text-gray-700">Toque num valor
              de semana para alterar</b> e confirme com Enter. Linhas <span className="text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">auto</span> vêm
              do sistema; se você digitar por cima, o número fica <span className="font-bold text-orange-600">laranja</span>, e apagar volta ao automático.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => mudarMes(-1)} className="px-3 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200" aria-label="Mês anterior">‹</button>
          <span className="font-black text-gray-900 min-w-[150px] text-center">{MESES[mes - 1]} {ano}</span>
          <button onClick={() => mudarMes(1)} className="px-3 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200" aria-label="Próximo mês">›</button>
        </div>
      </div>

      {faltaMigracao && (
        <div className="flex gap-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p>
            Falta criar as tabelas do financeiro no banco: rode <b>supabase/migracoes/010_financeiro.sql</b> no
            SQL Editor do Supabase. Até lá, os demonstrativos mostram só o que vem das vendas e não aceitam edição.
          </p>
        </div>
      )}
      {erro && <p className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm font-bold">{erro}</p>}

      
      <div className="flex flex-wrap gap-2">
        {VISOES.map((v) => (
          <button
            key={v.id}
            onClick={() => setVisao(v.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              visao === v.id ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {v.rotulo}
          </button>
        ))}
        {visao !== 'parametros' && (
          <button onClick={exportarCSV} className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gray-900 text-white hover:bg-gray-800">
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        )}
      </div>

      {visao === 'dre' && <Tabela linhas={dem.dre} periodos={dem.periodos} podeEditar={podeEditar} onSalvar={salvarCelula} />}
      {visao === 'dfc' && (
        <>
          <p className="text-xs text-gray-500">
            Método direto. Simplificação: a venda entra no caixa no dia em que é fechada (o recebível do cartão não é acompanhado).
            Despesas somadas aqui se alteram conta a conta no DRE.
          </p>
          <Tabela linhas={dem.dfc} periodos={dem.periodos} podeEditar={podeEditar} onSalvar={salvarCelula} />
        </>
      )}
      {visao === 'balanco' && (
        <>
          <p className="text-xs text-gray-500">
            Posição no fim de cada semana, acumulada desde o início do acompanhamento. É consequência do DRE,
            do fluxo de caixa e dos saldos de partida (em Parâmetros) — altere lá.
            O estoque só tem o valor de hoje — a aba Estoque não guarda histórico.
          </p>
          <Tabela linhas={dem.balanco} periodos={dem.periodos} podeEditar={false} onSalvar={salvarCelula} />
        </>
      )}

      {visao === 'parametros' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CAMPOS_PARAMETROS.map(({ chave, rotulo, tipo, dica }) => (
              <label key={chave} className="text-xs font-bold text-gray-500 bg-gray-50 rounded-xl p-4">
                {rotulo}
                <input
                  type={tipo === 'data' ? 'date' : 'text'}
                  inputMode={tipo === 'data' ? undefined : 'decimal'}
                  value={rascunhoParametros[chave] ?? ''}
                  onChange={(e) => setRascunhoParametros((r) => ({ ...r, [chave]: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-gray-900 bg-white"
                />
                {dica && <span className="block mt-1 font-normal text-gray-400">{dica}</span>}
              </label>
            ))}
          </div>
          <button onClick={salvarParametros} disabled={salvando || faltaMigracao}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold disabled:opacity-50">
            <Save className="w-4 h-4" /> Salvar parâmetros
          </button>
        </div>
      )}
    </div>
  );
}


interface Aberta { linha: number; coluna: number; texto: string; inicial: string }


function Tabela({ linhas, periodos, podeEditar, onSalvar }: {
  linhas: Linha[];
  periodos: Periodo[];
  podeEditar: boolean;
  onSalvar: (linha: Linha, p: Periodo, texto: string) => Promise<boolean>;
}) {
  const [aberta, setAberta] = useState<Aberta | null>(null);
  
  const enviando = useRef(false);
  const ultima = periodos.length - 1;

  const formatar = (l: Linha, v: number | null) => {
    if (v === null) return '';
    if (l.tom === 'percentual') return `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
    return brl(v);
  };

  const abrir = (li: number, ci: number) => {
    const v = linhas[li].valores[ci];
    const texto = v ? Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '';
    setAberta({ linha: li, coluna: ci, texto, inicial: texto });
  };

  const confirmar = async () => {
    if (!aberta || enviando.current) return;
    
    if (aberta.texto.trim() === aberta.inicial) { setAberta(null); return; }
    enviando.current = true;
    const ok = await onSalvar(linhas[aberta.linha], periodos[aberta.coluna], aberta.texto);
    enviando.current = false;
    if (ok) setAberta(null);
  };

  return (
    <div className="overflow-x-auto -mx-4 md:mx-0">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="sticky left-0 z-10 bg-white text-left py-2 px-3 text-xs uppercase tracking-wide text-gray-500 min-w-[200px]">Conta</th>
            {periodos.map((p, i) => (
              <th key={p.rotulo} className={`py-2 px-3 text-right whitespace-nowrap ${i === ultima ? 'bg-orange-50' : ''}`}>
                <span className="block text-xs font-black text-gray-900">{p.rotulo}</span>
                <span className="block text-[10px] font-medium text-gray-400">{diaCurto(p.inicio)}–{diaCurto(p.fim)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, li) => {
            const estilo =
              l.tom === 'titulo' ? 'pt-4 pb-1 text-xs uppercase tracking-wide font-black text-gray-500'
                : l.tom === 'total' ? 'py-2 font-black text-gray-900 border-t-2 border-gray-900'
                  : l.tom === 'subtotal' ? 'py-2 font-black text-gray-900 border-t border-gray-200'
                    : l.tom === 'grupo' ? 'pt-2 pb-1 font-bold text-gray-900'
                      : l.tom === 'percentual' ? 'py-1 text-xs italic text-gray-500'
                        : l.tom === 'nota' ? 'py-2 text-xs font-bold text-gray-500 border-t border-dashed border-gray-300'
                          : 'py-1 text-gray-700';
            const recuo = l.tom === 'linha' && l.edicao?.tipo === 'conta' && !l.rotulo.startsWith('(') ? 'pl-6' : l.tom === 'linha' ? 'pl-3' : '';
            return (
              <tr key={li}>
                <td className={`sticky left-0 z-10 bg-white px-3 ${estilo}`} title={l.dica}>
                  <span className={recuo}>{l.rotulo}</span>
                  {l.auto && <span className="ml-2 text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded align-middle">auto</span>}
                  {l.dica && l.tom !== 'titulo' && <span className={`block ${recuo || 'pl-3'} text-[10px] font-normal not-italic text-gray-400`}>{l.dica}</span>}
                </td>
                {l.valores.map((v, ci) => {
                  const editavel = podeEditar && Boolean(l.edicao) && ci !== ultima;
                  const manual = l.manual?.[ci] ?? false;
                  const fundo = ci === ultima ? 'bg-orange-50' : '';
                  const cor = manual ? 'text-orange-600 font-bold' : v !== null && v < 0 && l.tom !== 'percentual' ? 'text-red-600' : '';

                  if (aberta && aberta.linha === li && aberta.coluna === ci) {
                    return (
                      <td key={ci} className={`px-1 py-0.5 ${fundo}`}>
                        <input
                          autoFocus
                          inputMode="decimal"
                          value={aberta.texto}
                          onChange={(e) => setAberta({ ...aberta, texto: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void confirmar();
                            if (e.key === 'Escape') setAberta(null);
                          }}
                          onBlur={() => void confirmar()}
                          placeholder={l.edicao?.tipo === 'auto' ? 'vazio = automático' : '0,00'}
                          className="w-32 rounded-lg border-2 border-orange-500 px-2 py-1 text-right text-gray-900 bg-white tabular-nums"
                        />
                      </td>
                    );
                  }

                  return (
                    <td key={ci} className={`px-3 text-right whitespace-nowrap tabular-nums ${estilo} ${fundo} ${cor}`}>
                      {editavel ? (
                        <button
                          onClick={() => abrir(li, ci)}
                          title={manual ? 'Digitado à mão — apague para voltar ao automático' : 'Toque para alterar'}
                          className="min-w-[84px] text-right rounded-md px-1.5 -mx-1.5 border border-dashed border-transparent hover:border-orange-300 hover:bg-orange-50"
                        >
                          {formatar(l, v) || '—'}
                        </button>
                      ) : formatar(l, v)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
