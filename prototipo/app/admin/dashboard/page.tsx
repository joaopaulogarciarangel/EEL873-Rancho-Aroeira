'use client';
export const dynamic = 'force-dynamic';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { NUMEROS_DAS_MESAS } from '@/lib/mesas';
import { PRODUTOS } from '@/data/cardapio';
import { acompanhamentosDoCliente, exigePonto, limiteAcompanhamentos, PONTOS_CARNE } from '@/data/opcoes';
import {
  LogOut, LayoutDashboard, Package, TrendingUp, CloudRain,
  CalendarClock, Download, Trash2, Plus, Minus,
  RefreshCw, ReceiptText, XCircle, Target,
  PieChart, BarChart3, Sun, Umbrella, Activity, CheckCircle2, Check,
  Search, TrendingDown, LayoutGrid, Calendar, HandCoins, Inbox, Mic, Sparkles,
  Smartphone, Wifi, WifiOff, Timer, Landmark
} from 'lucide-react';
import { avaliarExemplo } from '@/lib/exemplo-suspeito';
import AbaFinanceiro from './_componentes/AbaFinanceiro';

const PIN_FINANCEIRO = '1234';

interface ItemAnotadoPorVoz {
  bruto?: { quantidade?: number };
  exibicao?: { nome?: string; observacao?: string };
  faltando?: string[];
}

interface ItemEmCorrecao {
  idProduto: string;
  idOpcao: string;
  ponto: string;
  acomps: Record<string, number>;
  quantidade: number;
  trecho: string;
}

interface FalaEmRevisao {
  id: string;
  fala: string;
  saida_crua: unknown;
  saida_validada?: {
    resposta?: string;
    adicionar?: ItemAnotadoPorVoz[];
    naoEntendi?: string[];
  };
  modelo: string;
  latencia_ms: number | null;
  sinal: 'aceito' | 'rejeitado' | 'parcial' | null;
  criado_em: string;
}

interface ExemploVoz {
  id: string;
  fala: string;
  carrinho_antes: unknown[];

  saida_correta: {
    resposta?: string;
    adicionar?: Array<{ idProduto?: string; quantidade?: number; ponto?: string }>;
    ajustar?: unknown[];
  };
  ativo: boolean;
  criado_em: string;
}

interface SessaoDeMesa {
  id: string;
  mesa: number;
  aberta_em: string;
  expira_em: string;

  ultima_voz_em: string | null;
  falas_na_sessao: number;
  criada_por: string;
}

function BRDateInput({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const toDisplay = (v: string) => v ? `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}` : '';
  const [text, setText] = useState(toDisplay(value));
  const pickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(toDisplay(value)); }, [value]);

  const handleText = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
    let fmt = digits;
    if (digits.length > 2) fmt = digits.slice(0, 2) + '/' + digits.slice(2);
    if (digits.length > 4) fmt = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
    setText(fmt);
    if (digits.length === 8) {
      const iso = `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
      if (!isNaN(new Date(iso).getTime())) onChange(iso);
    }
  };

  const handlePicker = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setText(toDisplay(e.target.value));
  };

  return (
    <div className="relative flex items-center">
      <input
        type="text"
        value={text}
        onChange={handleText}
        placeholder="DD/MM/AAAA"
        maxLength={10}
        className={className}
      />
      <button type="button" onClick={() => pickerRef.current?.showPicker()} className="absolute right-3 text-gray-400 hover:text-orange-500">
        <Calendar className="w-4 h-4" />
      </button>
      <input
        ref={pickerRef}
        type="date"
        value={value}
        onChange={handlePicker}
        className="absolute inset-0 opacity-0 pointer-events-none w-0"
        tabIndex={-1}
      />
    </div>
  );
}

function ehDoBar(item: { nome: string }): boolean {
  const info = PRODUTOS.find((p) => p.nome === item.nome);
  if (!info) return false;
  if (info.categoria === 'Sobremesas') return false;
  return info.setor === 'bar' || info.setor === 'balcao';
}

function EditorDeSaida({
  itens,
  setItens,
  resposta,
  setResposta,
  trechoPadrao,
  rotuloSalvar,
  aoSalvar,
  aoCancelar,
}: {
  itens: ItemEmCorrecao[];
  setItens: React.Dispatch<React.SetStateAction<ItemEmCorrecao[]>>;
  resposta: string;
  setResposta: (v: string) => void;
  trechoPadrao: string;
  rotuloSalvar: string;
  aoSalvar: () => void;
  aoCancelar: () => void;
}) {
  const trocarItem = (i: number, mudanca: Partial<ItemEmCorrecao>) =>
    setItens(prev => prev.map((item, j) => {
      if (j !== i) return item;
      const novo = { ...item, ...mudanca };

      if (mudanca.idProduto && mudanca.idProduto !== item.idProduto) {
        return { ...novo, idOpcao: '', ponto: '', acomps: {} };
      }
      return novo;
    }));

  return (
    <div className="space-y-3 bg-white border border-orange-200 rounded-xl p-4">
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
        O que o sistema deveria ter anotado
      </p>

      {itens.length === 0 && (
        <p className="text-sm text-gray-500 font-medium">
          Nenhum item. Se a fala não pedia nada do cardápio, salve assim mesmo —
          ensina o sistema a não inventar.
        </p>
      )}

      {itens.map((item, i) => {
        const produto = PRODUTOS.find(p => p.id === item.idProduto);
        const tamanhos = produto?.opcoesTamanho ?? [];
        const pedePonto = produto ? exigePonto(produto.categoria) : false;
        const acompsPermitidos = produto ? acompanhamentosDoCliente(produto.categoria) : [];
        const teto = produto ? limiteAcompanhamentos(produto.categoria) : 0;
        const usados = Object.values(item.acomps).reduce((s, n) => s + n, 0);

        return (
          <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2">
            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={item.idProduto}
                onChange={(e) => trocarItem(i, { idProduto: e.target.value })}
                className="flex-1 min-w-[200px] bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold text-gray-900 focus:border-orange-400 outline-none"
              >
                <option value="">— escolha o produto —</option>
                {PRODUTOS.map(p => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={20}
                value={item.quantidade}
                onChange={(e) => trocarItem(i, { quantidade: Math.max(1, Number(e.target.value) || 1) })}
                className="w-20 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold text-gray-900 focus:border-orange-400 outline-none"
              />

              <button
                onClick={() => setItens(prev => prev.filter((_, j) => j !== i))}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                title="Tirar este item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {(tamanhos.length > 0 || pedePonto) && (
              <div className="flex flex-wrap gap-2">
                {tamanhos.length > 0 && (
                  <select
                    value={item.idOpcao}
                    onChange={(e) => trocarItem(i, { idOpcao: e.target.value })}
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 focus:border-orange-400 outline-none"
                  >
                    <option value="">— tamanho —</option>
                    {tamanhos.map(o => (
                      <option key={o.idOpcao} value={o.idOpcao}>{o.rotulo}</option>
                    ))}
                  </select>
                )}
                {pedePonto && (
                  <select
                    value={item.ponto}
                    onChange={(e) => trocarItem(i, { ponto: e.target.value })}
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 focus:border-orange-400 outline-none"
                  >
                    <option value="">— ponto —</option>
                    {PONTOS_CARNE.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {acompsPermitidos.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {acompsPermitidos.map(nome => {
                  const marcado = Boolean(item.acomps[nome]);
                  const cheio = teto > 0 && usados >= teto && !marcado;
                  return (
                    <button
                      key={nome}
                      disabled={cheio}
                      onClick={() => {
                        const acomps = { ...item.acomps };
                        if (marcado) delete acomps[nome];
                        else acomps[nome] = 1;
                        trocarItem(i, { acomps });
                      }}
                      className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                        marcado
                          ? 'bg-orange-100 text-orange-700 border-orange-200'
                          : cheio
                            ? 'bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {nome}
                    </button>
                  );
                })}
                {teto > 0 && (
                  <span className="text-xs font-bold text-gray-400 self-center ml-1">
                    {usados} de {teto}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}

      <button
        onClick={() => setItens(prev => [
          ...prev,
          { idProduto: '', idOpcao: '', ponto: '', acomps: {}, quantidade: 1, trecho: trechoPadrao },
        ])}
        className="text-xs font-bold px-3 py-2 rounded-lg border border-dashed border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2"
      >
        <Plus className="w-4 h-4" /> Adicionar item
      </button>

      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
          O que o sistema deveria ter respondido
        </p>
        <textarea
          value={resposta}
          onChange={(e) => setResposta(e.target.value)}
          rows={2}
          placeholder="Ex.: Anotei 1x Picanha para 2 pessoas mal passada. Prefere normal ou zero na coca?"

          className="w-full p-3 text-sm text-gray-900 bg-white border border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={aoSalvar}
          className="text-xs font-bold px-4 py-2.5 rounded-lg border text-green-700 bg-green-50 border-green-200 hover:bg-green-100 transition-colors"
        >
          {rotuloSalvar}
        </button>
        <button
          onClick={aoCancelar}
          className="text-xs font-bold px-4 py-2.5 rounded-lg border text-gray-500 bg-white border-gray-200 hover:bg-gray-100 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const cupomRef = useRef<HTMLDivElement>(null);

  const INSUMOS_RESTAURANTE = [

  { nome: "Carne - Baby Beef", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Bacon", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Beef Chorizo", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Carne seca", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Filé Mignon", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Filé Mignon Suíno", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Frango (Peito)", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Linguiça Cofril", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Linguiça Calabresa", categoria: "Carnes", unidade: "kg" },
  { nome: "Carne - Picanha", categoria: "Carnes", unidade: "kg" },

  { nome: "Alho", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Banana da Terra", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Batata", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Cebola", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Couve", categoria: "Hortifruti", unidade: "Molho" },
  { nome: "Laranja", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Limão", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Tomate", categoria: "Hortifruti", unidade: "kg" },
  { nome: "Ovo Branco (Cartela)", categoria: "Hortifruti", unidade: "Unidade" },

  { nome: "Açúcar Cristal", categoria: "Mercearia", unidade: "kg" },
  { nome: "Açúcar Refinado", categoria: "Mercearia", unidade: "kg" },
  { nome: "Arroz - Fighera (5kg)", categoria: "Mercearia", unidade: "Pacote" },
  { nome: "Azeite - Ama Lusa", categoria: "Mercearia", unidade: "Garrafa" },
  { nome: "Café - Melita", categoria: "Mercearia", unidade: "Pacote" },
  { nome: "Creme de Leite", categoria: "Mercearia", unidade: "Caixa" },
  { nome: "Farinha", categoria: "Mercearia", unidade: "kg" },
  { nome: "Farinha de Trigo", categoria: "Mercearia", unidade: "kg" },
  { nome: "Feijão Preto", categoria: "Mercearia", unidade: "kg" },
  { nome: "Feijão Vermelho", categoria: "Mercearia", unidade: "kg" },
  { nome: "Leite Condensado", categoria: "Mercearia", unidade: "Caixa" },
  { nome: "Óleo de Soja", categoria: "Mercearia", unidade: "Garrafa" },
  { nome: "Pão - Minibaguete", categoria: "Mercearia", unidade: "Pct (10)" },
  { nome: "Sal Churrasco", categoria: "Mercearia", unidade: "kg" },
  { nome: "Sal Cozinha", categoria: "Mercearia", unidade: "kg" },
  { nome: "Sal Grosso", categoria: "Mercearia", unidade: "kg" },

  { nome: "Canela", categoria: "Temperos", unidade: "Unidade" },
  { nome: "Tempero Alecrim", categoria: "Temperos", unidade: "Unidade" },
  { nome: "Tempero Chimichurri", categoria: "Temperos", unidade: "Unidade" },
  { nome: "Tempero Ervas", categoria: "Temperos", unidade: "Unidade" },

  { nome: "Margarina Qualy", categoria: "Laticínios", unidade: "kg" },
  { nome: "Queijo Provolone", categoria: "Laticínios", unidade: "kg" },
  { nome: "Sorvete Creme", categoria: "Sobremesas", unidade: "Pote" },
  { nome: "Gelo", categoria: "Diversos", unidade: "Saco" },

  { nome: "Água Mineral c/ Gás", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Água Mineral s/ Gás", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Cachaça Velho Barreiro", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Coca-Cola 600ml", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Coca-Cola KS", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Guaraná Lata", categoria: "Bebidas", unidade: "Lata" },
  { nome: "Guaravita", categoria: "Bebidas", unidade: "Copo" },
  { nome: "Mineirinho", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Suco Lata", categoria: "Bebidas", unidade: "Lata" },
  { nome: "Vinho", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Vodka", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Cerveja Amstel 600ml", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Cerveja Heineken 600ml", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Cerveja Original 600ml", categoria: "Bebidas", unidade: "Garrafa" },
  { nome: "Cerveja Stella Artois 300ml", categoria: "Bebidas", unidade: "Garrafa" },

  { nome: "Bala - Halls", categoria: "Bomboniere", unidade: "Unidade" },
  { nome: "Bala - Mentos", categoria: "Bomboniere", unidade: "Unidade" },
  { nome: "Bala - Trident", categoria: "Bomboniere", unidade: "Unidade" },

  { nome: "Água Sanitária", categoria: "Limpeza", unidade: "Litro" },
  { nome: "Álcool 70%", categoria: "Limpeza", unidade: "Frasco" },
  { nome: "Desinfetante UAU", categoria: "Limpeza", unidade: "Frasco" },
  { nome: "Detergente", categoria: "Limpeza", unidade: "Frasco" },
  { nome: "Esponja", categoria: "Limpeza", unidade: "Unidade" },
  { nome: "Pano Multiuso", categoria: "Limpeza", unidade: "Unidade" },
  { nome: "Veja", categoria: "Limpeza", unidade: "Frasco" },

  { nome: "Botijão de Gás", categoria: "Diversos", unidade: "Unidade" },
  { nome: "Fósforos", categoria: "Diversos", unidade: "Pacote" },
  { nome: "Embalagem Viagem", categoria: "Descartáveis", unidade: "Unidade" },
  { nome: "Guardanapo Cozinha", categoria: "Descartáveis", unidade: "Pacote" },
  { nome: "Guardanapo Mesa", categoria: "Descartáveis", unidade: "Pacote" },
  { nome: "Filtro de Café", categoria: "Descartáveis", unidade: "Unidade" },
  { nome: "Papel Higiênico", categoria: "Descartáveis", unidade: "Pacote" },
  { nome: "Papel Toalha Lavabo", categoria: "Descartáveis", unidade: "Pacote" },
  { nome: "Papel Toalha Cozinha", categoria: "Descartáveis", unidade: "Pacote" },
  { nome: "Sacola Bobina 20x30", categoria: "Descartáveis", unidade: "Rolo" },
];
  const [buscaEstoque, setBuscaEstoque] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [abaAtiva, setAbaAtiva] = useState('resumo');
  const [vendas, setVendas] = useState<any[]>([]);
  const [vendaExpandida, setVendaExpandida] = useState<any>(null);
  const [estoque, setEstoque] = useState<any[]>([]);

  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [carregandoFeedbacks, setCarregandoFeedbacks] = useState(false);

  const [pinLiberado, setPinLiberado] = useState(false);
  const [pinDigitado, setPinDigitado] = useState('');
  const [pinErrado, setPinErrado] = useState(false);

  const [menuMaisAberto, setMenuMaisAberto] = useState(false);

  const [falasVoz, setFalasVoz] = useState<FalaEmRevisao[]>([]);

  const [exemplosVoz, setExemplosVoz] = useState<ExemploVoz[]>([]);
  const [carregandoVoz, setCarregandoVoz] = useState(false);

  const [corrigindoVoz, setCorrigindoVoz] = useState<string | null>(null);

  const [editandoExemplo, setEditandoExemplo] = useState<string | null>(null);
  const [itensCorrecao, setItensCorrecao] = useState<ItemEmCorrecao[]>([]);
  const [respostaCorrecao, setRespostaCorrecao] = useState('');
  const [erroVoz, setErroVoz] = useState<string | null>(null);

  const [sessoesMesa, setSessoesMesa] = useState<SessaoDeMesa[]>([]);
  const [tetoFalas, setTetoFalas] = useState(60);
  const [painelMesasAberto, setPainelMesasAberto] = useState(false);

  const [mesaNoDetalhe, setMesaNoDetalhe] = useState<number | null>(null);
  const [carregandoSessoes, setCarregandoSessoes] = useState(false);

  const [pedidosAtivos, setPedidosAtivos] = useState<any[]>([]);

  const [comandasCaixa, setComandasCaixa] = useState<Record<number, any[]>>({});
  const [mesasAguardando, setMesasAguardando] = useState<number[]>([]);
  const [mesaSelecionadaCaixa, setMesaSelecionadaCaixa] = useState<number | null>(null);
  const [incluirTaxa, setIncluirTaxa] = useState(true);
  const [formaPagamentoCaixa, setFormaPagamentoCaixa] = useState('PIX');
  const [modalTrocarMesaAberto, setModalTrocarMesaAberto] = useState(false);
  const [modalGuloseimasAberto, setModalGuloseimasAberto] = useState(false);

  const [statusPartes, setStatusPartes] = useState<Record<string, string>>({});

  const [dataInicio, setDataInicio] = useState(() => new Date().toISOString().split('T')[0]);
  const [dataFim, setDataFim] = useState(() => new Date().toISOString().split('T')[0]);
  const [metaDiaria, setMetaDiaria] = useState(3000);

  interface ComissaoDia { data: string; valor_comissao: number; num_funcionarios: number; valor_por_funcionario: number; }
  const [comissoesDia, setComissoesDia] = useState<Record<string, ComissaoDia>>({});
  const [modalComissaoAberto, setModalComissaoAberto] = useState(false);
  const [valorComissao, setValorComissao] = useState('');
  const [numFuncionarios, setNumFuncionarios] = useState('');

  useEffect(() => {
    supabase.from('comissoes_dia').select('*').then(({ data }) => {
      if (!data) return;
      const mapa: Record<string, ComissaoDia> = {};
      data.forEach((c: any) => { mapa[c.data] = c; });
      setComissoesDia(mapa);
    });
  }, []);

  useEffect(() => {

    if (sessionStorage.getItem('gestor_pin_ok') === '1') setPinLiberado(true);

    const metaSalva = localStorage.getItem('gestor_meta');
    if (metaSalva) setMetaDiaria(Number(metaSalva));

    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        window.location.href = (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + '/admin/login/';
      } else {
        setUser(session.user);
        buscarHistorico();
        buscarEstoque();
        buscarPedidosAtivos();
      }
    };
    checkUser();

    const channelVendas = supabase
      .channel('mudancas-vendas')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendas_historico' }, () => buscarHistorico())
      .subscribe();

    const channelEstoque = supabase
      .channel('mudancas-estoque')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'estoque' }, () => buscarEstoque())
      .subscribe();

    const channelPedidos = supabase
      .channel('mudancas-pedidos')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => buscarPedidosAtivos())
      .subscribe();

    return () => {
      supabase.removeChannel(channelVendas);
      supabase.removeChannel(channelEstoque);
      supabase.removeChannel(channelPedidos);
    };
  }, []);

  const buscarFeedbacks = useCallback(async () => {
    setCarregandoFeedbacks(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/feedbacks', {
        headers: { authorization: `Bearer ${session.access_token}` },
        cache: 'no-store',
      });
      const j = await r.json();
      if (r.ok) setFeedbacks(j.feedbacks ?? []);
    } catch {
    } finally {
      setCarregandoFeedbacks(false);
    }
  }, []);

  const marcarFeedbackLido = async (id: string, lido: boolean) => {
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, lido } : f));
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await fetch('/api/admin/feedbacks', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ id, lido }),
    });
  };

  useEffect(() => {
    if (abaAtiva === 'feedbacks') buscarFeedbacks();
  }, [abaAtiva, buscarFeedbacks]);

  const feedbacksNaoLidos = feedbacks.filter(f => !f.lido).length;
  const exemplosPendentes = exemplosVoz.filter(e => !e.ativo);
  const exemplosAtivos = exemplosVoz.filter(e => e.ativo);

  const buscarFalasVoz = useCallback(async () => {
    setCarregandoVoz(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/voz', {
        headers: { authorization: `Bearer ${session.access_token}` },
        cache: 'no-store',
      });
      const j = await r.json();
      if (r.ok) {
        setFalasVoz(j.falas ?? []);
        setExemplosVoz(Array.isArray(j.exemplos) ? j.exemplos : []);
      }
    } catch {
    } finally {
      setCarregandoVoz(false);
    }
  }, []);

  useEffect(() => {
    if (abaAtiva === 'voz') buscarFalasVoz();
  }, [abaAtiva, buscarFalasVoz]);

  const buscarSessoes = useCallback(async () => {
    setCarregandoSessoes(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/sessoes', {
        headers: { authorization: `Bearer ${session.access_token}` },
        cache: 'no-store',
      });
      const j = await r.json();
      if (r.ok) {
        setSessoesMesa(Array.isArray(j.sessoes) ? j.sessoes : []);
        if (typeof j.teto === 'number') setTetoFalas(j.teto);
      }
    } catch {
    } finally {
      setCarregandoSessoes(false);
    }
  }, []);

  useEffect(() => {
    if (abaAtiva === 'voz') buscarSessoes();
  }, [abaAtiva, buscarSessoes]);

  const agirNaMesa = async (mesa: number, acao: 'desconectar' | 'liberar-falas') => {
    const pergunta = acao === 'desconectar'
      ? `Desconectar a Mesa ${mesa}? Quem estiver pedindo pelo celular nela perde o acesso na hora. A comanda não é apagada.`
      : `Zerar as falas por voz da Mesa ${mesa}? Ela volta a poder pedir falando.`;
    if (!window.confirm(pergunta)) return;

    setErroVoz(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/sessoes', {
        method: 'PATCH',
        headers: {
          authorization: `Bearer ${session.access_token}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ mesa, acao }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setErroVoz(j.erro ?? 'Não consegui concluir a ação.');
        return;
      }
      if (acao === 'desconectar') setMesaNoDetalhe(null);
    } catch {
      setErroVoz('Rede falhou. Tente de novo.');
    } finally {

      buscarSessoes();
    }
  };

  const julgarExemplo = async (
    id: string,
    acao: 'confirmar' | 'desligar' | 'devolver' | 'apagar' | 'editar',
    saidaCorreta?: unknown,
  ) => {
    setErroVoz(null);
    setExemplosVoz(prev =>
      acao === 'devolver' || acao === 'apagar'
        ? prev.filter(e => e.id !== id)
        : acao === 'editar'
          ? prev.map(e =>
              e.id === id ? { ...e, saida_correta: saidaCorreta as ExemploVoz['saida_correta'] } : e,
            )
          : prev.map(e => (e.id === id ? { ...e, ativo: acao === 'confirmar' } : e)),
    );

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/voz', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ id, acao }),
      });
      if (!r.ok) {
        setErroVoz('Não deu para atualizar o exemplo. A lista foi recarregada.');
        buscarFalasVoz();
        return;
      }
      if (acao === 'devolver') {
        const j = await r.json().catch(() => ({}));

        if (j.devolvida === false) {
          setErroVoz('O exemplo foi apagado, mas a fala original já não existe mais para rejulgar.');
        }
        buscarFalasVoz();
      }
    } catch {
      setErroVoz('Sem conexão. A lista foi recarregada.');
      buscarFalasVoz();
    }
  };

  const julgarFala = async (id: string, veredito: 'certo' | 'corrigido' | 'ignorado', saidaCorreta?: unknown) => {
    setErroVoz(null);
    setFalasVoz(prev => prev.filter(f => f.id !== id));
    setCorrigindoVoz(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const r = await fetch('/api/admin/voz', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ id, veredito, saidaCorreta }),
      });
      if (!r.ok) {
        setErroVoz('Não deu para registrar. A fila foi recarregada.');
        buscarFalasVoz();
        return;
      }

      if (veredito !== 'ignorado') buscarFalasVoz();
    } catch {
      setErroVoz('Sem conexão. A fila foi recarregada.');
      buscarFalasVoz();
    }
  };

  const abrirCorrecaoVoz = (fala: FalaEmRevisao) => {
    const crua = (fala.saida_crua ?? {}) as {
      resposta?: string;
      adicionar?: Array<Record<string, unknown>>;
    };

    setItensCorrecao(
      (crua.adicionar ?? [])
        .filter((item) => String(item.idProduto ?? '').trim() !== '')
        .map((item): ItemEmCorrecao => {
        const acomps: Record<string, number> = {};
        for (const a of (item.acomps as Array<{ nome?: string; quantidade?: number }>) ?? []) {
          if (a?.nome) acomps[a.nome] = Math.max(1, Number(a.quantidade) || 1);
        }
        return {
          idProduto: String(item.idProduto ?? ''),
          idOpcao: String(item.idOpcao ?? ''),
          ponto: String(item.ponto ?? ''),
          acomps,
          quantidade: Math.max(1, Number(item.quantidade) || 1),
          trecho: String(item.trecho ?? ''),
        };
      }),
    );
    setRespostaCorrecao(String(crua.resposta ?? ''));
    setCorrigindoVoz(fala.id);
    setErroVoz(null);
  };

  const abrirEdicaoExemplo = (ex: ExemploVoz) => {
    setItensCorrecao(
      (ex.saida_correta?.adicionar ?? []).map((item): ItemEmCorrecao => {
        const acomps: Record<string, number> = {};
        for (const a of (item as { acomps?: Array<{ nome?: string; quantidade?: number }> }).acomps ?? []) {
          if (a?.nome) acomps[a.nome] = Math.max(1, Number(a.quantidade) || 1);
        }
        return {
          idProduto: String(item.idProduto ?? ''),
          idOpcao: String((item as { idOpcao?: string }).idOpcao ?? ''),
          ponto: String(item.ponto ?? ''),
          acomps,
          quantidade: Math.max(1, Number(item.quantidade) || 1),
          trecho: String((item as { trecho?: string }).trecho ?? ex.fala),
        };
      }),
    );
    setRespostaCorrecao(String(ex.saida_correta?.resposta ?? ''));
    setEditandoExemplo(ex.id);
    setErroVoz(null);
  };

  const salvarEdicaoExemplo = (id: string) => {
    if (itensCorrecao.some(i => !i.idProduto)) {
      setErroVoz(
        'O exemplo NÃO foi salvo: há item sem produto escolhido. ' +
          'Escolha o produto, ou remova a linha, e salve de novo.',
      );
      return;
    }
    setEditandoExemplo(null);
    julgarExemplo(id, 'editar', {
      resposta: respostaCorrecao,
      adicionar: itensCorrecao.map(i => ({
        idProduto: i.idProduto,
        idOpcao: i.idOpcao,
        ponto: i.ponto,
        acomps: Object.entries(i.acomps).map(([nome, quantidade]) => ({ nome, quantidade })),
        quantidade: i.quantidade,
        trecho: i.trecho,
      })),
      remover: [],
      ajustar: [],
      naoEntendi: [],
    });
  };

  const salvarCorrecaoVoz = (id: string) => {
    const semProduto = itensCorrecao.some(i => !i.idProduto);
    if (semProduto) {

      setErroVoz(
        'A correção NÃO foi salva: há item sem produto escolhido. ' +
          'Escolha o produto, ou remova a linha, e salve de novo.',
      );
      return;
    }

    julgarFala(id, 'corrigido', {
      resposta: respostaCorrecao,
      adicionar: itensCorrecao.map(i => ({
        idProduto: i.idProduto,
        idOpcao: i.idOpcao,
        ponto: i.ponto,
        acomps: Object.entries(i.acomps).map(([nome, quantidade]) => ({ nome, quantidade })),
        quantidade: i.quantidade,
        trecho: i.trecho,
      })),
      remover: [],
      ajustar: [],
      naoEntendi: [],
    });
  };

  const handleMudancaMeta = (valor: number) => {
    setMetaDiaria(valor);
    localStorage.setItem('gestor_meta', valor.toString());
  };

  const buscarHistorico = async () => {
    const { data } = await supabase.from('vendas_historico').select('*').order('criado_em', { ascending: false });
    if (data) setVendas(data);
    setLoading(false);
  };

  const buscarEstoque = async () => {
    const { data } = await supabase.from('estoque').select('*').order('nome_produto', { ascending: true });
    if (data) setEstoque(data);
  };

  const buscarPedidosAtivos = async () => {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .neq('status', 'finalizado')
      .neq('status', 'entregue')
      .order('created_at', { ascending: false });

    if (error) console.error("Erro ao buscar pedidos:", error);
    if (data) setPedidosAtivos(data);
  };

  useEffect(() => {
    if (abaAtiva === 'fechamento') {
      const carregarMesasCaixa = async () => {
        const { data } = await supabase.from('pedidos').select('*').neq('status', 'finalizado');
        if (data) {
          const comandasAgrupadas: Record<number, any[]> = {};
          const aguardando: number[] = [];

          data.forEach((pedido) => {
            const numero = pedido.mesa;
            if (!comandasAgrupadas[numero]) comandasAgrupadas[numero] = [];
            if (pedido.itens) comandasAgrupadas[numero].push(...pedido.itens);

            if (pedido.status === 'entregue' && !aguardando.includes(numero)) aguardando.push(numero);
          });
          setComandasCaixa(comandasAgrupadas);

          setMesasAguardando(Object.keys(comandasAgrupadas).map(Number));
        }
      };
      carregarMesasCaixa();
    }
  }, [abaAtiva, pedidosAtivos]);

  const imprimirPreConta = () => {
    if (!mesaSelecionadaCaixa) return;

    if (cupomRef.current) {
      const conteudoCupom = cupomRef.current.innerHTML;
      const janelaImpressao = window.open('', '', 'height=600,width=400');

      if (janelaImpressao) {
        janelaImpressao.document.write(`
          <html>
            <head>
              <title>Conferencia_Mesa_${mesaSelecionadaCaixa}</title>
              <style>
                @page { margin: 0; }
                body {
                  font-family: 'Courier New', Courier, monospace;
                  width: 76mm;
                  margin: 0;
                  padding: 4mm 2mm;
                  font-size: 11px;
                  color: black;
                  text-transform: uppercase;
                }
                * { box-sizing: border-box; }
                .text-center { text-align: center; }
                .font-bold { font-weight: bold; }
                .border-dashed { border-bottom: 1px dashed black; margin: 6px 0; }
                .flex-between { display: flex; justify-content: space-between; align-items: center; }
                .item-row { margin-bottom: 4px; }
                .item-calc { padding-left: 20px; display: flex; justify-content: space-between; }
              </style>
            </head>
            <body>
              ${conteudoCupom}
            </body>
          </html>
        `);
        janelaImpressao.document.close();
        janelaImpressao.focus();

        setTimeout(() => {
          janelaImpressao.print();
          janelaImpressao.close();
        }, 250);
      }
    }
  };

  const encerrarMesaCaixa = async () => {
    if (!mesaSelecionadaCaixa) return;
    if (!window.confirm(`Confirmar o encerramento e pagamento da Mesa ${mesaSelecionadaCaixa}?`)) return;

    const itensConsumidos = comandasCaixa[mesaSelecionadaCaixa] || [];
    const subtotal = Number(itensConsumidos.reduce((acc, item) => acc + item.preco * item.quantidade, 0).toFixed(2));

    const ehItemCozinha = (id: string) => {
      const base = (id || '').split('-')[0];
      if (base.startsWith('cf')) return false;
      return base.startsWith('c') || base.startsWith('e') || base.startsWith('pe');
    };

    const { data: pedidosMesa } = await supabase
      .from('pedidos')
      .select('created_at, entregue_em, itens')
      .eq('mesa', mesaSelecionadaCaixa)
      .not('entregue_em', 'is', null);

    let tempoPreparo: number | null = null;
    if (pedidosMesa && pedidosMesa.length > 0) {
      const tempos = pedidosMesa
        .filter(p => p.itens?.some((i: any) => ehItemCozinha(i.idProduto)))
        .map(p => Math.floor((new Date(p.entregue_em).getTime() - new Date(p.created_at).getTime()) / 60000))
        .filter(t => t > 0);
      if (tempos.length > 0) tempoPreparo = Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length);
    }

    try {
      await supabase.from('vendas_historico').insert([{
        mesa: mesaSelecionadaCaixa,
        itens: itensConsumidos,
        valor_total: subtotal,
        forma_pagamento: formaPagamentoCaixa,
        tempo_preparo_min: tempoPreparo,
        taxa_servico_paga: incluirTaxa
      }]);

      await supabase.from('pedidos').update({ status: 'finalizado' }).eq('mesa', mesaSelecionadaCaixa);

      setMesaSelecionadaCaixa(null);
      buscarPedidosAtivos();
      alert(`Mesa ${mesaSelecionadaCaixa} encerrada com sucesso!`);

    } catch (error) {
      console.error(error);
      alert("Erro ao encerrar a mesa.");
    }
  };

  const alterarQuantidadeGuloseima = async (idProduto: string, nome: string, preco: number, delta: number) => {
    if (!mesaSelecionadaCaixa) return;

    const { data: pedidosMesa } = await supabase
      .from('pedidos')
      .select('id, itens')
      .eq('mesa', mesaSelecionadaCaixa)
      .neq('status', 'finalizado')
      .limit(1);

    if (!pedidosMesa || pedidosMesa.length === 0) {
      if (delta < 0) return;
      alert('Nenhum pedido ativo encontrado para esta mesa. Peça ao garçom para iniciar um pedido.');
      return;
    }

    const pedidoExistente = pedidosMesa[0];
    let itens = [...(pedidoExistente.itens || [])];

    const idx = itens.findIndex((i: any) => i.idProduto === idProduto);

    if (idx >= 0) {
      itens[idx] = { ...itens[idx], quantidade: itens[idx].quantidade + delta };
      if (itens[idx].quantidade <= 0) {
        itens.splice(idx, 1);
      }
    } else {
      if (delta > 0) {
        itens.push({
          uid: Math.random().toString(36).substring(7),
          idProduto,
          nome,
          preco,
          quantidade: 1,
          observacao: '',
          setor: 'balcao'
        });
      }
    }

    await supabase.from('pedidos').update({ itens }).eq('id', pedidoExistente.id);

    setComandasCaixa(prev => ({ ...prev, [mesaSelecionadaCaixa]: itens }));
  };

  const trocarMesa = async (novaMesa: number) => {
    if (!mesaSelecionadaCaixa || novaMesa === mesaSelecionadaCaixa) return;
    if (!window.confirm(`Mover comanda da Mesa ${mesaSelecionadaCaixa} para a Mesa ${novaMesa}?`)) return;

    await supabase.from('pedidos')
      .update({ mesa: novaMesa })
      .eq('mesa', mesaSelecionadaCaixa)
      .neq('status', 'finalizado');

    setComandasCaixa(prev => {
      const novo = { ...prev };
      novo[novaMesa] = [...(novo[mesaSelecionadaCaixa!] || [])];
      delete novo[mesaSelecionadaCaixa!];
      return novo;
    });

    setMesaSelecionadaCaixa(novaMesa);
    setModalTrocarMesaAberto(false);
    buscarPedidosAtivos();
  };

  const forcarExclusaoPedido = async (id: number) => {
    if (!window.confirm("Atenção Gestor: Tem certeza que deseja apagar este pedido à força?")) return;
    setPedidosAtivos(prev => prev.filter(p => p.id !== id));
    await supabase.from('pedidos').delete().eq('id', id);
  };

  const marcarComoFeito = (chave: string) => {
    setStatusPartes(prev => ({ ...prev, [chave]: 'feito' }));
  };

  const removerParte = async (chave: string, pedidoId: number, temCozinha: boolean, temBar: boolean) => {
    setStatusPartes(prev => {
      const newState = { ...prev, [chave]: 'removido' };
      const chaveCoz = `coz-${pedidoId}`;
      const chaveBar = `bar-${pedidoId}`;
      const cozRemovida = !temCozinha || newState[chaveCoz] === 'removido';
      const barRemovido = !temBar || newState[chaveBar] === 'removido';

      if (cozRemovida && barRemovido) {
        setPedidosAtivos(lista => lista.filter(p => p.id !== pedidoId));
        supabase.from('pedidos').update({ status: 'entregue', entregue_em: new Date().toISOString() }).eq('id', pedidoId).then();
      }
      return newState;
    });
  };

  const vendasFiltradas = vendas.filter(v => {
    const d = new Date(v.criado_em);
    const dataLocal = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return dataLocal >= dataInicio && dataLocal <= dataFim;
  });

  const totalPago = (v: any) => v.taxa_servico_paga !== false ? Number(v.valor_total) * 1.1 : Number(v.valor_total);
  const brutoParaLiquido = (bruto: number, v: any) => v.taxa_servico_paga !== false ? bruto / 1.1 : bruto;

  const faturamentoTotal = vendasFiltradas.reduce((acc, v) => acc + totalPago(v), 0);
  const ticketMedio = vendasFiltradas.length > 0 ? faturamentoTotal / vendasFiltradas.length : 0;
  const progressoMeta = Math.min((faturamentoTotal / metaDiaria) * 100, 100);

  const totalDezPorcentoDia = vendasFiltradas.reduce((acc, v) => acc + (v.taxa_servico_paga !== false ? Number(v.valor_total) * 0.1 : 0), 0);
  const numFuncionariosInt = parseInt(numFuncionarios, 10);
  const valorComissaoFloat = parseFloat(valorComissao);
  const comissaoPorFuncionario = numFuncionariosInt > 0 && !isNaN(valorComissaoFloat) ? valorComissaoFloat / numFuncionariosInt : 0;

  const faturamentoPagamentos = vendasFiltradas.reduce((acc, v) => {
    const forma = v.forma_pagamento || 'Não Informado';
    acc[forma] = (acc[forma] || 0) + totalPago(v);
    return acc;
  }, {} as Record<string, number>);

  const contagemProdutos = vendasFiltradas.reduce((acc, v) => {
    if (v.itens && Array.isArray(v.itens)) {
      v.itens.forEach((item: any) => {
        if (item.nome && item.quantidade > 0) {
          acc[item.nome] = (acc[item.nome] || 0) + item.quantidade;
        }
      });
    }
    return acc;
  }, {} as Record<string, number>);

  const produtosContadosArray = Object.entries(contagemProdutos) as [string, number][];

  const top5Produtos = [...produtosContadosArray]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const top5MenosVendidos = [...produtosContadosArray]
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5);

  const analiseClima = vendas.reduce((acc, v) => {
    const clima = v.clima_condicao || 'Não Informado';
    if (!acc[clima]) acc[clima] = { faturamento: 0, dias: new Set<string>() };
    acc[clima].faturamento += totalPago(v);
    acc[clima].dias.add(new Date(v.criado_em).toDateString());
    return acc;
  }, {} as Record<string, { faturamento: number, dias: Set<string> }>);

  const atualizarClimaEmLote = async (condicao: string, dataIso: string) => {
    const dataAlvo = new Date(dataIso);
    const inicioDia = new Date(dataAlvo.setHours(0, 0, 0, 0)).toISOString();
    const fimDia = new Date(dataAlvo.setHours(23, 59, 59, 999)).toISOString();
    setVendas(prev => prev.map(v => {
      const dataV = new Date(v.criado_em);
      if (dataV >= new Date(inicioDia) && dataV <= new Date(fimDia)) return { ...v, clima_condicao: condicao };
      return v;
    }));
    await supabase.from('vendas_historico').update({ clima_condicao: condicao }).gte('criado_em', inicioDia).lte('criado_em', fimDia);
  };
  const atualizarPagamento = async (id: string | number, pag: string) => {
    setVendas(prev => prev.map(v => v.id === id ? { ...v, forma_pagamento: pag } : v));
    await supabase.from('vendas_historico').update({ forma_pagamento: pag }).eq('id', id);
  };
  const atualizarTaxaServico = async (id: string | number, paga: boolean) => {
    setVendas(prev => prev.map(v => v.id === id ? { ...v, taxa_servico_paga: paga } : v));
    await supabase.from('vendas_historico').update({ taxa_servico_paga: paga }).eq('id', id);
  };

  const atualizarValorVenda = async (id: string | number, val: number) => {
    if (isNaN(val)) return;
    setVendas(prev => prev.map(v => v.id === id ? { ...v, valor_total: val } : v));
    await supabase.from('vendas_historico').update({ valor_total: val }).eq('id', id);
  };

  const abrirComissao = () => {
    const existente = comissoesDia[dataInicio];
    setValorComissao((existente ? existente.valor_comissao : totalDezPorcentoDia).toFixed(2));
    setNumFuncionarios(existente ? String(existente.num_funcionarios) : '');
    setModalComissaoAberto(true);
  };

  const salvarComissao = async () => {
    const valor = parseFloat(valorComissao);
    const num = parseInt(numFuncionarios, 10);
    if (isNaN(valor) || isNaN(num) || num <= 0) {
      return alert('Preencha a comissão e um número de pessoas maior que zero.');
    }
    const registro: ComissaoDia = {
      data: dataInicio,
      valor_comissao: Number(valor.toFixed(2)),
      num_funcionarios: num,
      valor_por_funcionario: Number((valor / num).toFixed(2)),
    };
    const { error } = await supabase.from('comissoes_dia').upsert(registro, { onConflict: 'data' });
    if (error) return alert('Erro ao salvar comissão: ' + error.message);
    setComissoesDia(prev => ({ ...prev, [dataInicio]: registro }));
    setModalComissaoAberto(false);
  };
  const removerVenda = async (id: string | number) => {
    if (!window.confirm("Excluir esta venda permanentemente?")) return;
    setVendas(prev => prev.filter(v => v.id !== id));
    await supabase.from('vendas_historico').delete().eq('id', id);
  };

  const identificarDataEspecial = (dataISO: string): string => {
    const d = new Date(dataISO);
    const ano = d.getFullYear();
    const mes = d.getMonth() + 1;
    const dia = d.getDate();
    const diaSemana = d.getDay();

    const a = ano % 19;
    const b = Math.floor(ano / 100);
    const c = ano % 100;
    const dd = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - dd - g + 15) % 30;
    const ii = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * ii - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mesPascoa = Math.floor((h + l - 7 * m + 114) / 31);
    const diaPascoa = ((h + l - 7 * m + 114) % 31) + 1;
    const pascoa = new Date(ano, mesPascoa - 1, diaPascoa);

    const addDias = (base: Date, n: number) => new Date(base.getTime() + n * 86400000);
    const igual = (a: Date, b: Date) => a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

    if (igual(d, addDias(pascoa, -51))) return 'Pré-Carnaval (Sexta)';
    if (igual(d, addDias(pascoa, -50))) return 'Pré-Carnaval (Sábado)';
    if (igual(d, addDias(pascoa, -49))) return 'Carnaval (Domingo)';
    if (igual(d, addDias(pascoa, -48))) return 'Carnaval (Segunda)';
    if (igual(d, addDias(pascoa, -47))) return 'Carnaval (Terça)';
    if (igual(d, addDias(pascoa, -2)))  return 'Sexta-feira Santa';
    if (igual(d, pascoa))               return 'Páscoa';
    if (igual(d, addDias(pascoa, 60)))  return 'Corpus Christi';

    if (mes === 5 && diaSemana === 0) {
      const domingosMaio: number[] = [];
      for (let x = 1; x <= 31; x++) { const t = new Date(ano, 4, x); if (t.getDay() === 0) domingosMaio.push(t.getDate()); }
      if (dia === domingosMaio[1]) return 'Dia das Mães';
    }

    if (mes === 8 && diaSemana === 0) {
      const domingoAgosto: number[] = [];
      for (let x = 1; x <= 31; x++) { const t = new Date(ano, 7, x); if (t.getDay() === 0) domingoAgosto.push(t.getDate()); }
      if (dia === domingoAgosto[1]) return 'Dia dos Pais';
    }

    const fixos: Record<string, string> = {
      '01/01': 'Ano Novo',
      '20/01': 'São Sebastião (Feriado RJ)',
      '23/04': 'São Jorge (Feriado RJ)',
      '21/04': 'Tiradentes',
      '01/05': 'Dia do Trabalho',
      '12/06': 'Dia dos Namorados',
      '24/06': 'São João (São João da Barra)',
      '07/09': 'Independência do Brasil',
      '12/10': 'Nossa Senhora Aparecida',
      '02/11': 'Finados',
      '15/11': 'Proclamação da República',
      '20/11': 'Consciência Negra',
      '24/12': 'Véspera de Natal',
      '25/12': 'Natal',
      '31/12': 'Réveillon',
    };

    const chave = `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`;
    return fixos[chave] ?? '';
  };

  const exportarCSV = () => {
    if (vendasFiltradas.length === 0) return alert("Nenhum dado para exportar neste período.");
    const cabecalho = ["Data", "Hora", "Mesa", "Forma de Pagamento", "Temperatura", "Clima", "Data Especial", "Valor Total", "Tempo de Preparo (min)", "Itens Consumidos", "Nº Funcionários", "Comissão Distribuída (10%)", "Valor por Funcionário"];
    const linhas = vendasFiltradas.map(v => {
      const d = new Date(v.criado_em);
      const data = d.toLocaleDateString('pt-BR');
      const hora = d.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});
      const itensFormatados = v.itens && Array.isArray(v.itens) ? v.itens.map((i: any) => `${i.quantidade}x ${i.nome}`).join(' - ') : 'Sem registro';
      const dataEspecial = identificarDataEspecial(v.criado_em);
      const valorCSV = v.taxa_servico_paga !== false ? Number((Number(v.valor_total) * 1.1).toFixed(2)) : Number(v.valor_total);
      const chaveDia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const com = comissoesDia[chaveDia];
      const numFunc = com ? String(com.num_funcionarios) : 'N/D';
      const comissaoDist = com ? com.valor_comissao.toFixed(2).replace('.', ',') : 'N/D';
      const porFunc = com ? com.valor_por_funcionario.toFixed(2).replace('.', ',') : 'N/D';
      return [data, hora, v.mesa, v.forma_pagamento || 'N/D', v.clima_temperatura ? `${v.clima_temperatura}C` : 'N/D', v.clima_condicao || 'N/D', dataEspecial || '—', valorCSV.toFixed(2).replace('.', ','), v.tempo_preparo_min ?? 'N/D', `"${itensFormatados}"`, numFunc, comissaoDist, porFunc].join(';');
    });
    const blob = new Blob(["﻿" + [cabecalho.join(';'), ...linhas].join(String.fromCharCode(10))], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `vendas_${dataInicio}_${dataFim}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const alterarQuantidadeEstoque = async (id: string | number, delta: number) => {
    const item = estoque.find(e => e.id === id);
    if (!item) return;
    const novaQtd = Math.max(0, Number(item.quantidade_atual) + delta);
    setEstoque(prev => prev.map(e => e.id === id ? { ...e, quantidade_atual: novaQtd } : e));
    await supabase.from('estoque').update({ quantidade_atual: novaQtd }).eq('id', id);
  };
  const definirQuantidadeEstoque = async (id: string | number, novaQtd: number) => {
    if (isNaN(novaQtd) || novaQtd < 0) return;
    setEstoque(prev => prev.map(e => e.id === id ? { ...e, quantidade_atual: novaQtd } : e));
    await supabase.from('estoque').update({ quantidade_atual: novaQtd }).eq('id', id);
  };
  const atualizarStatusEstoque = async (id: string | number, novoStatus: string) => {
    setEstoque(prev => prev.map(e => e.id === id ? { ...e, status: novoStatus } : e));
    await supabase.from('estoque').update({ status: novoStatus }).eq('id', id);
  };
  const sincronizarEstoque = async () => {
    if (!window.confirm("Isso vai puxar a sua nova planilha de compras (Insumos) para o estoque. Continuar?")) return;

    const nomesNoBanco = estoque.map(e => e.nome_produto);
    const produtosFaltantes = INSUMOS_RESTAURANTE.filter(p => !nomesNoBanco.includes(p.nome));

    if (produtosFaltantes.length === 0) {
      alert("A sua planilha de estoque já está 100% sincronizada com o banco!");
      return;
    }

    const novosInsumos = produtosFaltantes.map(p => ({
      nome_produto: p.nome,
      categoria: p.categoria,
      unidade_medida: p.unidade,
      quantidade_atual: 0,
      estoque_minimo: p.categoria === 'Carnes' ? 5 : 10,
      custo_unitario: 0,
      status: 'Adequado'
    }));

    const { error } = await supabase.from('estoque').insert(novosInsumos);
    if (error) {
      alert("Erro ao sincronizar. Verifique sua conexão com o banco.");
    } else {
      alert(`${produtosFaltantes.length} novos insumos foram adicionados ao estoque!`);
      buscarEstoque();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + '/admin/login/';
  };

  const estoqueFiltrado = buscaEstoque.trim() !== ''
    ? estoque.filter(item => item.nome_produto.toLowerCase().includes(buscaEstoque.toLowerCase()))
    : estoque;

  const estoqueAgrupado = estoqueFiltrado.reduce((acc, item) => {
    if (!acc[item.categoria]) acc[item.categoria] = [];
    acc[item.categoria].push(item);
    return acc;
  }, {} as Record<string, any[]>)

  const abaTrancada = (abaAtiva === 'resumo' || abaAtiva === 'historico' || abaAtiva === 'financeiro') && !pinLiberado;

  const conferirPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinDigitado === PIN_FINANCEIRO) {
      setPinLiberado(true);

      sessionStorage.setItem('gestor_pin_ok', '1');
      setPinDigitado('');
      setPinErrado(false);
    } else {
      setPinErrado(true);
      setPinDigitado('');
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500">A carregar painel...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">

      <aside className="w-64 bg-gray-950 text-white flex-col hidden md:flex fixed h-full">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-black tracking-wider text-orange-500 uppercase">Backoffice</h1>
          <p className="text-xs text-gray-500 font-bold mt-1 truncate">{user?.email}</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setAbaAtiva('resumo')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'resumo' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <LayoutDashboard className="w-5 h-5" /> Visão Geral
          </button>
          <button onClick={() => setAbaAtiva('operacao')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'operacao' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <Activity className="w-5 h-5" /> Operação ao Vivo
          </button>
          <button onClick={() => setAbaAtiva('fechamento')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'fechamento' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <ReceiptText className="w-5 h-5" /> Fechamento (Caixa)
          </button>
          <button onClick={() => setAbaAtiva('historico')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'historico' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <TrendingUp className="w-5 h-5" /> Histórico de Vendas
          </button>
          <button onClick={() => setAbaAtiva('estoque')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'estoque' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <Package className="w-5 h-5" /> Controle de Estoque
          </button>
          <button onClick={() => setAbaAtiva('voz')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'voz' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <Mic size={20} /> Pedidos por Voz
            {falasVoz.length > 0 && (
              <span className="ml-auto bg-orange-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{falasVoz.length}</span>
            )}
          </button>

          <button onClick={() => setAbaAtiva('financeiro')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'financeiro' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <Landmark className="w-5 h-5" /> Financeiro
          </button>

          <button onClick={() => setAbaAtiva('feedbacks')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${abaAtiva === 'feedbacks' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:bg-gray-900'}`}>
            <Inbox className="w-5 h-5" /> Recados do Site
            {feedbacksNaoLidos > 0 && (
              <span className="ml-auto bg-orange-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{feedbacksNaoLidos}</span>
            )}
          </button>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl font-bold transition-all">
            <LogOut className="w-5 h-5" /> Sair
          </button>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 w-full bg-gray-950 border-t border-gray-800 z-50 flex justify-around pb-4 pt-2 shadow-2xl">
        <button onClick={() => { setAbaAtiva('resumo'); setMenuMaisAberto(false); }} className={`flex flex-col items-center p-2 flex-1 ${abaAtiva === 'resumo' ? 'text-orange-500' : 'text-gray-400'}`}>
          <LayoutDashboard className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Painel</span>
        </button>
        <button onClick={() => { setAbaAtiva('operacao'); setMenuMaisAberto(false); }} className={`flex flex-col items-center p-2 flex-1 ${abaAtiva === 'operacao' ? 'text-orange-500' : 'text-gray-400'}`}>
          <Activity className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Salão</span>
        </button>
        <button onClick={() => { setAbaAtiva('fechamento'); setMenuMaisAberto(false); }} className={`flex flex-col items-center p-2 flex-1 ${abaAtiva === 'fechamento' ? 'text-orange-500' : 'text-gray-400'}`}>
          <ReceiptText className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Caixa</span>
        </button>
        <button onClick={() => { setAbaAtiva('estoque'); setMenuMaisAberto(false); }} className={`flex flex-col items-center p-2 flex-1 ${abaAtiva === 'estoque' ? 'text-orange-500' : 'text-gray-400'}`}>
          <Package className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Estoque</span>
        </button>
        <button
          onClick={() => setMenuMaisAberto((v) => !v)}
          className={`flex flex-col items-center p-2 flex-1 relative ${
            menuMaisAberto || abaAtiva === 'historico' || abaAtiva === 'financeiro' || abaAtiva === 'voz' || abaAtiva === 'feedbacks'
              ? 'text-orange-500' : 'text-gray-400'
          }`}
        >
          <LayoutGrid className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Mais</span>
          {(falasVoz.length > 0 || feedbacksNaoLidos > 0) && !menuMaisAberto && (
            <span className="absolute top-1 right-1/4 w-2.5 h-2.5 bg-orange-500 rounded-full" />
          )}
        </button>
      </nav>

      {menuMaisAberto && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black/60 z-40"
            onClick={() => setMenuMaisAberto(false)}
          />
          <div className="md:hidden fixed bottom-[76px] left-0 right-0 z-50 bg-gray-950 border-t border-gray-800 p-3 space-y-1 shadow-2xl">
            {([
              { id: 'historico', rotulo: 'Histórico de Vendas', Icone: TrendingUp, aviso: 0 },
              { id: 'financeiro', rotulo: 'Financeiro', Icone: Landmark, aviso: 0 },
              { id: 'voz', rotulo: 'Pedidos por Voz', Icone: Mic, aviso: falasVoz.length },
              { id: 'feedbacks', rotulo: 'Recados do Site', Icone: Inbox, aviso: feedbacksNaoLidos },
            ] as const).map(({ id, rotulo, Icone, aviso }) => (
              <button
                key={id}
                onClick={() => { setAbaAtiva(id); setMenuMaisAberto(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                  abaAtiva === id ? 'bg-orange-600 text-white' : 'text-gray-300 hover:bg-gray-900'
                }`}
              >
                <Icone className="w-5 h-5" /> {rotulo}
                {aviso > 0 && (
                  <span className="ml-auto bg-orange-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{aviso}</span>
                )}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-5 h-5" /> Sair
            </button>
          </div>
        </>
      )}

      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto w-full">
        <header className="mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h2 className="text-3xl font-black text-gray-900">
              {abaAtiva === 'resumo' && 'Visão Geral do Negócio'}
              {abaAtiva === 'operacao' && 'Monitoramento do Salão'}
              {abaAtiva === 'fechamento' && 'Caixa do Restaurante'}
              {abaAtiva === 'historico' && 'Histórico de Vendas'}
              {abaAtiva === 'estoque' && 'Controle de Estoque'}
              {abaAtiva === 'voz' && 'Revisão dos Pedidos por Voz'}
              {abaAtiva === 'financeiro' && 'DRE, Fluxo de Caixa e Balanço'}
              {abaAtiva === 'feedbacks' && 'Recados do Site'}
            </h2>
          </div>

          <div className={`flex flex-wrap items-center gap-3 ${abaTrancada ? 'hidden' : ''}`}>
            {abaAtiva === 'historico' && (
              <button onClick={abrirComissao} className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg active:scale-95">
                <HandCoins className="w-5 h-5" /> Comissão
              </button>
            )}
            {(abaAtiva === 'historico' || abaAtiva === 'resumo') && (
              <div className="flex items-center gap-2">
                <BRDateInput
                  value={dataInicio}
                  onChange={setDataInicio}
                  className="bg-white border border-gray-300 text-gray-900 px-3 pr-9 py-3 rounded-xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-sm w-36"
                />
                <span className="text-gray-500 font-bold text-sm">até</span>
                <BRDateInput
                  value={dataFim}
                  onChange={setDataFim}
                  className="bg-white border border-gray-300 text-gray-900 px-3 pr-9 py-3 rounded-xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-sm w-36"
                />
              </div>
            )}

            {abaAtiva === 'historico' && (
              <button onClick={exportarCSV} className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg active:scale-95 flex-1 md:flex-none">
                <Download className="w-5 h-5" /> Exportar
              </button>
            )}

            {abaAtiva === 'estoque' && (
              <button onClick={sincronizarEstoque} className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg active:scale-95 w-full md:w-auto">
                <RefreshCw className="w-5 h-5" /> Sincronizar Novos Produtos
              </button>
            )}
          </div>
        </header>

        {abaAtiva === 'operacao' && (
          <div className="space-y-8">
            <p className="text-gray-600 font-medium">
              Controle o fluxo de saída. Marque "Feito" quando estiver pronto, e "Remover" quando o garçom levar.
            </p>

            {pedidosAtivos.length === 0 ? (
                <div className="col-span-full p-10 text-center bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-800 font-black text-xl">Salão zerado!</p>
                  <p className="text-gray-500 font-medium">Nenhum pedido aguardando preparo no momento.</p>
                </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                <div className="bg-orange-50/50 p-4 rounded-3xl border border-orange-100">
                  <div className="flex items-center gap-3 mb-6 px-2">
                    <div className="w-3 h-8 bg-orange-600 rounded-full"></div>
                    <h3 className="font-black text-2xl text-gray-900">Preparo (Cozinha)</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pedidosAtivos.map(pedido => {
                      const itensCozinha = pedido.itens?.filter((item: any) => !ehDoBar(item)) || [];
                      const itensBar = pedido.itens?.filter((item: any) => ehDoBar(item)) || [];

                      const temCozinha = itensCozinha.length > 0;
                      const temBar = itensBar.length > 0;
                      const chaveCoz = `coz-${pedido.id}`;

                      if (!temCozinha || statusPartes[chaveCoz] === 'removido') return null;
                      const isFeito = statusPartes[chaveCoz] === 'feito';

                      return (
                        <div key={chaveCoz} className={`bg-white border-2 rounded-2xl shadow-sm overflow-hidden flex flex-col transition-all ${isFeito ? 'border-gray-200 opacity-80' : 'border-orange-200'}`}>
                          <div className={`p-3 flex justify-between items-center text-white ${isFeito ? 'bg-gray-400' : 'bg-orange-500'}`}>
                            <h4 className="font-black text-xl">Mesa {pedido.mesa}</h4>
                            <span className="text-xs font-bold px-2 py-1 bg-black/20 rounded-md uppercase">
                              {isFeito ? 'Aguardando Garçom' : 'Comida'}
                            </span>
                          </div>
                          <div className="p-4 flex-1">
                            <ul className="space-y-3">
                              {itensCozinha.flatMap((item: any, idx: number) =>
                                Array.from({ length: item.quantidade || 1 }, (_, unidade: number) => (
                                  <li key={`${idx}-${unidade}`} className={`flex justify-between items-start border-b border-gray-50 pb-2 ${isFeito ? 'line-through text-gray-400' : ''}`}>
                                    <div>
                                      <span className={`font-black mr-2 ${isFeito ? 'text-gray-400' : 'text-orange-600'}`}>•</span>
                                      <span className={`font-bold ${isFeito ? 'text-gray-400' : 'text-gray-800'}`}>{item.nome}</span>
                                      {item.observacao && <p className="text-xs font-bold text-red-500 mt-1 uppercase tracking-wide">Obs: {item.observacao}</p>}
                                    </div>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>
                          <div className="p-3 bg-gray-50 flex gap-2">
                            {isFeito ? (
                              <button onClick={() => removerParte(chaveCoz, pedido.id, temCozinha, temBar)} className="flex-1 py-3 bg-gray-800 text-white font-black rounded-xl hover:bg-gray-900 transition-colors flex items-center justify-center gap-2">
                                <Check className="w-5 h-5"/> Remover (Entregue)
                              </button>
                            ) : (
                              <button onClick={() => marcarComoFeito(chaveCoz)} className="flex-1 py-3 bg-green-500 text-white font-black rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                <CheckCircle2 className="w-5 h-5"/> Feito
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-blue-50/50 p-4 rounded-3xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-6 px-2">
                    <div className="w-3 h-8 bg-blue-600 rounded-full"></div>
                    <h3 className="font-black text-2xl text-gray-900">Bar (Bebidas)</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pedidosAtivos.map(pedido => {
                      const itensCozinha = pedido.itens?.filter((item: any) => !ehDoBar(item)) || [];
                      const itensBar = pedido.itens?.filter((item: any) => ehDoBar(item)) || [];

                      const temCozinha = itensCozinha.length > 0;
                      const temBar = itensBar.length > 0;
                      const chaveBar = `bar-${pedido.id}`;

                      if (!temBar || statusPartes[chaveBar] === 'removido') return null;
                      const isFeito = statusPartes[chaveBar] === 'feito';

                      return (
                        <div key={chaveBar} className={`bg-white border-2 rounded-2xl shadow-sm overflow-hidden flex flex-col transition-all ${isFeito ? 'border-gray-200 opacity-80' : 'border-blue-200'}`}>
                          <div className={`p-3 flex justify-between items-center text-white ${isFeito ? 'bg-gray-400' : 'bg-blue-600'}`}>
                            <h4 className="font-black text-xl">Mesa {pedido.mesa}</h4>
                            <span className="text-xs font-bold px-2 py-1 bg-black/20 rounded-md uppercase">
                              {isFeito ? 'Aguardando Garçom' : 'Bebida'}
                            </span>
                          </div>
                          <div className="p-4 flex-1">
                            <ul className="space-y-3">
                              {itensBar.flatMap((item: any, idx: number) =>
                                Array.from({ length: item.quantidade || 1 }, (_, unidade: number) => (
                                  <li key={`${idx}-${unidade}`} className={`flex justify-between items-start border-b border-gray-50 pb-2 ${isFeito ? 'line-through text-gray-400' : ''}`}>
                                    <div>
                                      <span className={`font-black mr-2 ${isFeito ? 'text-gray-400' : 'text-blue-600'}`}>•</span>
                                      <span className={`font-bold ${isFeito ? 'text-gray-400' : 'text-gray-800'}`}>{item.nome}</span>
                                    </div>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>
                          <div className="p-3 bg-gray-50 flex gap-2">
                            {isFeito ? (
                              <button onClick={() => removerParte(chaveBar, pedido.id, temCozinha, temBar)} className="flex-1 py-3 bg-gray-800 text-white font-black rounded-xl hover:bg-gray-900 transition-colors flex items-center justify-center gap-2">
                                <Check className="w-5 h-5"/> Remover (Entregue)
                              </button>
                            ) : (
                              <button onClick={() => marcarComoFeito(chaveBar)} className="flex-1 py-3 bg-green-500 text-white font-black rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                <CheckCircle2 className="w-5 h-5"/> Feito
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {abaAtiva === 'fechamento' && (
          <div className="space-y-6">

            {mesaSelecionadaCaixa === null ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {NUMEROS_DAS_MESAS.map((numero) => {
                  const itensNestaMesa = comandasCaixa[numero] || [];
                  const mesaOcupada = itensNestaMesa.length > 0;
                  const aguardandoPagamento = mesasAguardando.includes(numero);

                  return (
                    <button
                      key={numero}
                      disabled={!mesaOcupada}
                      onClick={() => { setMesaSelecionadaCaixa(numero); setIncluirTaxa(true); setFormaPagamentoCaixa('PIX'); }}
                      className={`relative border-2 rounded-2xl flex flex-col items-center justify-center p-8 transition-transform
                        ${!mesaOcupada ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                          : aguardandoPagamento ? 'bg-orange-50 border-orange-400 active:scale-95 shadow-md'
                          : 'bg-white border-gray-300 active:scale-95'}`}
                    >
                      <span className={`text-sm font-bold uppercase tracking-widest mb-1 ${mesaOcupada ? 'text-orange-700' : 'text-gray-500'}`}>Mesa</span>
                      <span className={`text-4xl font-black ${mesaOcupada ? 'text-gray-900' : 'text-gray-400'}`}>{numero}</span>
                      {mesaOcupada && <span className="absolute bottom-2 text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">R$ {itensNestaMesa.reduce((a, b) => a + b.preco * b.quantidade, 0).toFixed(2)}</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                  <h3 className="font-black text-2xl text-gray-900">Conta da Mesa {mesaSelecionadaCaixa}</h3>
                  <button onClick={() => setMesaSelecionadaCaixa(null)} className="p-2 bg-gray-100 rounded-full text-gray-800 hover:bg-gray-200">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-3 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                  {(comandasCaixa[mesaSelecionadaCaixa] || []).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center border-b border-gray-50 pb-2">
                      <span className="font-bold text-gray-800">{item.quantidade}x {item.nome}</span>
                      <span className="font-black text-gray-900">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setModalGuloseimasAberto(true)}
                  className="w-full mb-6 py-3 border-2 border-dashed border-orange-300 text-orange-600 rounded-xl font-bold hover:bg-orange-50 hover:border-orange-400 transition-colors flex items-center justify-center gap-2"
                >
                  <Package className="w-5 h-5" /> Adicionar Guloseimas
                </button>

                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
                  <div className="flex justify-between text-gray-600 font-bold">
                    <span>Subtotal</span>
                    <span>R$ {(comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0).toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-gray-200 cursor-pointer select-none active:scale-[0.98]" onClick={() => setIncluirTaxa(!incluirTaxa)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${incluirTaxa ? 'bg-orange-600' : 'bg-gray-200'}`}>
                        {incluirTaxa && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                      <span className="font-extrabold text-sm text-gray-900">Taxa de Serviço (10%)</span>
                    </div>
                    <span className="font-black text-gray-900">
                      R$ {incluirTaxa ? ((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * 0.1).toFixed(2) : '0.00'}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Forma de Pagamento</label>
                      <select value={formaPagamentoCaixa} onChange={(e) => setFormaPagamentoCaixa(e.target.value)} className="w-full bg-white text-black border border-gray-300 font-bold p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500">
                        <option value="PIX" className="text-black">PIX</option>
                        <option value="Cartão de Crédito" className="text-black">Cartão de Crédito</option>
                        <option value="Cartão de Débito" className="text-black">Cartão de Débito</option>
                        <option value="Dinheiro" className="text-black">Dinheiro</option>
                      </select>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <span className="font-black text-2xl text-gray-900">Total</span>
                    <span className="font-black text-3xl text-orange-700">
                      R$ {((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * (incluirTaxa ? 1.1 : 1)).toFixed(2)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3 mt-4">
                    <button onClick={imprimirPreConta} className="w-full bg-gray-900 hover:bg-gray-800 text-white font-black text-lg py-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2">
                      <ReceiptText className="w-5 h-5" /> 1. Imprimir Conferência
                    </button>

                    <button onClick={() => setModalTrocarMesaAberto(true)} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-lg py-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2">
                      <LayoutGrid className="w-5 h-5" /> 2. Trocar de Mesa
                    </button>

                    <button onClick={encerrarMesaCaixa} className="w-full bg-green-600 hover:bg-green-500 text-white font-black text-lg py-4 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-5 h-5" /> 3. Confirmar Pagamento e Liberar
                    </button>
                  </div>

                  {modalTrocarMesaAberto && (
                    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setModalTrocarMesaAberto(false)}>
                      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-black text-gray-900 mb-1">Trocar de Mesa</h3>
                        <p className="text-sm text-gray-500 mb-4">Selecione a mesa de destino para a comanda da Mesa {mesaSelecionadaCaixa}.</p>
                        <div className="grid grid-cols-6 gap-2">
                          {NUMEROS_DAS_MESAS.map(num => {
                            const ocupada = num in comandasCaixa && num !== mesaSelecionadaCaixa;
                            const atual = num === mesaSelecionadaCaixa;
                            return (
                              <button
                                key={num}
                                disabled={ocupada || atual}
                                onClick={() => trocarMesa(num)}
                                className={`h-14 rounded-xl font-black text-lg transition-all
                                  ${atual ? 'bg-orange-100 text-orange-400 border-2 border-orange-300 cursor-not-allowed' :
                                    ocupada ? 'bg-gray-100 text-gray-300 cursor-not-allowed' :
                                    'bg-blue-600 hover:bg-blue-500 text-white active:scale-95 shadow'}`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                        <button onClick={() => setModalTrocarMesaAberto(false)} className="mt-4 w-full py-2 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors">
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}

                  {modalGuloseimasAberto && (
                    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setModalGuloseimasAberto(false)}>
                      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-black text-gray-900 mb-1">Adicionar Guloseimas</h3>
                        <p className="text-sm text-gray-500 mb-4">Escolha a guloseima para adicionar à conta da Mesa {mesaSelecionadaCaixa}.</p>

                        <div className="space-y-3">
                          {[{ id: 'g1', nome: 'Mentos', preco: 4.00 }, { id: 'g2', nome: 'Trident', preco: 3.50 }].map(guloseima => {
                            const itemNoCarrinho = (comandasCaixa[mesaSelecionadaCaixa!] || []).find((i: any) => i.idProduto === guloseima.id);
                            const quantidade = itemNoCarrinho ? itemNoCarrinho.quantidade : 0;

                            return (
                              <div key={guloseima.id} className="w-full p-4 border border-gray-200 rounded-xl flex justify-between items-center bg-white shadow-sm transition-colors">
                                <div>
                                  <span className="font-bold text-gray-800 block">{guloseima.nome}</span>
                                  <span className="font-black text-orange-600">R$ {guloseima.preco.toFixed(2)}</span>
                                </div>

                                <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1 border border-gray-300">
                                  <button
                                    onClick={() => alterarQuantidadeGuloseima(guloseima.id, guloseima.nome, guloseima.preco, -1)}
                                    className="p-1 bg-white rounded shadow-sm text-black hover:bg-gray-50 active:scale-95 transition-transform"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="font-black w-6 text-center text-black text-lg">{quantidade}</span>
                                  <button
                                    onClick={() => alterarQuantidadeGuloseima(guloseima.id, guloseima.nome, guloseima.preco, 1)}
                                    className="p-1 bg-white rounded shadow-sm text-black hover:bg-gray-50 active:scale-95 transition-transform"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <button onClick={() => setModalGuloseimasAberto(false)} className="mt-6 w-full py-3 rounded-xl font-bold text-white bg-gray-900 hover:bg-gray-800 shadow-md transition-colors">
                          Pronto
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {abaTrancada && (
          <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-10 shadow-sm max-w-md mx-auto mt-6 text-center">
            <div className="bg-orange-50 rounded-2xl w-16 h-16 flex items-center justify-center mx-auto mb-5">
              <HandCoins className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="font-black text-xl text-gray-900">Área financeira</h3>
            <p className="text-sm text-gray-500 font-medium mt-1 mb-6">
              Digite o PIN para ver faturamento e histórico de vendas.
            </p>

            <form onSubmit={conferirPin} className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"

                pattern="[0-9]*"
                maxLength={8}
                value={pinDigitado}
                onChange={(e) => { setPinDigitado(e.target.value.replace(/\D/g, '')); setPinErrado(false); }}
                placeholder="••••"
                autoFocus
                className={`w-full text-center tracking-[0.6em] text-2xl font-black py-4 rounded-xl border-2 outline-none transition-colors ${
                  pinErrado
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-400'
                }`}
              />
              {pinErrado && (
                <p className="text-sm font-bold text-red-600">PIN incorreto.</p>
              )}
              <button
                type="submit"
                disabled={pinDigitado.length === 0}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-xl transition-colors shadow-sm"
              >
                Entrar
              </button>
            </form>

            <p className="text-xs text-gray-400 font-medium mt-5">
              O painel volta a pedir o PIN quando esta aba do navegador for fechada.
            </p>
          </div>
        )}

        {abaAtiva === 'resumo' && !abaTrancada && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3 text-orange-600 mb-2">
                  <TrendingUp className="w-6 h-6" />
                  <h3 className="font-bold">Faturamento ({dataInicio === dataFim ? new Date(dataInicio + 'T12:00:00').toLocaleDateString('pt-BR') : `${new Date(dataInicio + 'T12:00:00').toLocaleDateString('pt-BR')} – ${new Date(dataFim + 'T12:00:00').toLocaleDateString('pt-BR')}`})</h3>
                </div>
                <p className="text-3xl font-black text-gray-900">R$ {faturamentoTotal.toFixed(2)}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3 text-blue-600 mb-2">
                  <ReceiptText className="w-6 h-6" />
                  <h3 className="font-bold">Ticket Médio</h3>
                </div>
                <p className="text-3xl font-black text-gray-900">R$ {ticketMedio.toFixed(2)}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3 text-green-600 mb-2">
                  <LayoutDashboard className="w-6 h-6" />
                  <h3 className="font-bold">Mesas Atendidas</h3>
                </div>
                <p className="text-3xl font-black text-gray-900">{vendasFiltradas.length}</p>
              </div>

              <div className="bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-800 relative overflow-hidden">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-white">
                    <Target className="w-5 h-5 text-orange-500" />
                    <h3 className="font-bold">Meta Diária</h3>
                  </div>
                  <input
                    type="number"
                    value={metaDiaria}
                    onChange={(e) => handleMudancaMeta(Number(e.target.value))}
                    className="w-20 bg-gray-800 text-white text-right px-2 py-1 rounded-lg text-sm font-bold border border-gray-700 outline-none focus:border-orange-500"
                  />
                </div>
                <p className="text-2xl font-black text-white mb-3">{progressoMeta.toFixed(0)}% <span className="text-sm font-medium text-gray-400">concluído</span></p>
                <div className="w-full bg-gray-800 rounded-full h-3">
                  <div className="bg-orange-500 h-3 rounded-full transition-all duration-1000" style={{ width: `${progressoMeta}%` }}></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 lg:col-span-1">
                <h3 className="font-black text-xl text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-orange-600" /> Top 5 Mais Vendidos
                </h3>
                {top5Produtos.length === 0 ? (
                  <p className="text-gray-500 font-medium">Nenhuma venda no período.</p>
                ) : (
                  <div className="space-y-4">
                    {top5Produtos.map(([nome, qtd], index) => (
                      <div key={nome} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-black ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                            {index + 1}
                          </span>
                          <span className="font-bold text-gray-800 text-sm truncate max-w-[150px]">{nome}</span>
                        </div>
                        <span className="font-black text-gray-900">{qtd}x</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 xl:col-span-1">
                <h3 className="font-black text-xl text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-red-600" /> Menos Vendidos
                </h3>
                {top5MenosVendidos.length === 0 ? (
                  <p className="text-gray-500 font-medium">Nenhuma venda no período.</p>
                ) : (
                  <div className="space-y-4">
                    {top5MenosVendidos.map(([nome, qtd], index) => (
                      <div key={nome} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-black bg-gray-100 text-gray-600`}>
                            {index + 1}
                          </span>
                          <span className="font-bold text-gray-800 text-sm truncate max-w-[150px]">{nome}</span>
                        </div>
                        <span className="font-black text-gray-900">{qtd}x</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 lg:col-span-1">
                <h3 className="font-black text-xl text-gray-900 mb-4 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-orange-600" /> Por Pagamento
                </h3>
                {Object.keys(faturamentoPagamentos).length === 0 ? (
                  <p className="text-gray-500 font-medium">Nenhum dado financeiro.</p>
                ) : (
                  <div className="space-y-4">
                    {(Object.entries(faturamentoPagamentos) as [string, number][]).map(([forma, valor]) => {
                      const porcentagem = ((valor / faturamentoTotal) * 100).toFixed(0);
                      return (
                        <div key={forma}>
                          <div className="flex justify-between items-end mb-1">
                            <span className="font-bold text-gray-700 text-sm">{forma}</span>
                            <span className="font-black text-gray-900 text-sm">R$ {valor.toFixed(2)}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div className="bg-orange-500 h-2.5 rounded-full" style={{ width: `${porcentagem}%` }}></div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 lg:col-span-1">
                <h3 className="font-black text-xl text-gray-900 mb-4 flex items-center gap-2">
                  <CloudRain className="w-5 h-5 text-blue-500" /> Vendas vs. Clima
                </h3>
                <p className="text-xs text-gray-500 font-medium mb-4">Baseado no histórico total do restaurante.</p>
                <div className="space-y-3">
                  {(Object.entries(analiseClima) as [string, { faturamento: number, dias: Set<string> }][])
                    .filter(([c]) => c !== 'Não Informado')
                    .map(([clima, dados]) => {
                    const faturamentoMedio = dados.dias.size > 0 ? dados.faturamento / dados.dias.size : 0;
                    return (
                      <div key={clima} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2">
                          {clima === 'Ensolarado' && <Sun className="w-5 h-5 text-yellow-500" />}
                          {clima === 'Chuvoso' && <Umbrella className="w-5 h-5 text-blue-500" />}
                          {(clima === 'Nublado' || clima === 'Frio') && <CloudRain className="w-5 h-5 text-gray-500" />}
                          <span className="font-bold text-gray-800 text-sm">{clima}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Fat. Médio/Dia</p>
                          <p className="font-black text-gray-900">R$ {faturamentoMedio.toFixed(2)}</p>
                        </div>
                      </div>
                    )
                  })}
                  {Object.keys(analiseClima).filter(c => c !== 'Não Informado').length === 0 && (
                    <p className="text-sm text-gray-500 italic">Preencha o clima no Histórico para ver a magia acontecer.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {abaAtiva === 'estoque' && (
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            {estoque.length === 0 ? (
               <div className="text-center p-10 text-gray-500">
                 <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                 <p className="font-bold text-lg">Estoque Vazio</p>
                 <p>Clique no botão "Sincronizar Novos Produtos" para puxar seus itens.</p>
               </div>
            ) : (
              <>

                <div className="mb-6 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Buscar produto no estoque..."
                    value={buscaEstoque}
                    onChange={(e) => setBuscaEstoque(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 font-bold pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-colors shadow-sm"
                  />
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-gray-900 text-sm uppercase tracking-wider">
                        <th className="p-4 font-black">Produto</th>
                        <th className="p-4 font-black text-center">Medida</th>
                        <th className="p-4 font-black text-center">Quantidade Atual</th>
                        <th className="p-4 font-black text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Object.entries(estoqueAgrupado) as [string, any[]][]).map(([categoria, itens]) => (
                        <React.Fragment key={categoria}>
                          <tr className="bg-gray-100 border-y border-gray-200">
                            <td colSpan={4} className="p-3 font-black text-gray-900 uppercase tracking-widest text-sm">
                              <div className="flex items-center gap-3">
                                <div className="w-2 h-6 bg-orange-500 rounded-full"></div>
                                {categoria}
                              </div>
                            </td>
                          </tr>
                          {itens.map((item: any) => (
                              <tr key={item.id} className="border-b border-gray-100 hover:bg-orange-50/50 transition-colors">
                                <td className="p-4 font-extrabold text-gray-900">{item.nome_produto}</td>
                                <td className="p-4 text-center text-sm font-bold text-gray-800">{item.unidade_medida}</td>
                                <td className="p-4">
                                  <div className="flex items-center justify-center gap-1 md:gap-2">
                                    <button onClick={() => alterarQuantidadeEstoque(item.id, -1)} className="p-2 bg-white border border-gray-200 text-gray-900 hover:bg-red-50 hover:text-red-600 rounded-lg shadow-sm transition-colors active:scale-95"><Minus className="w-4 h-4" /></button>
                                    <input
                                      type="number"
                                      min="0"
                                      value={item.quantidade_atual}
                                      onChange={(e) => {
                                        const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                                        setEstoque(prev => prev.map(el => el.id === item.id ? { ...el, quantidade_atual: val } : el));
                                      }}
                                      onBlur={(e) => {
                                        const val = parseInt(e.target.value);
                                        definirQuantidadeEstoque(item.id, isNaN(val) ? 0 : val);
                                      }}
                                      className="font-black text-xl md:text-2xl w-16 md:w-20 text-center text-gray-900 bg-transparent border-b-2 border-transparent hover:border-gray-300 focus:border-orange-500 focus:outline-none transition-colors"
                                    />
                                    <button onClick={() => alterarQuantidadeEstoque(item.id, 1)} className="p-2 bg-white border border-gray-200 text-gray-900 hover:bg-green-50 hover:text-green-600 rounded-lg shadow-sm transition-colors active:scale-95"><Plus className="w-4 h-4" /></button>
                                  </div>
                                </td>
                                <td className="p-4 text-center">
                                  <select
                                    value={item.status || 'Adequado'}
                                    onChange={(e) => atualizarStatusEstoque(item.id, e.target.value)}
                                    className={`font-black p-2 rounded-full text-[10px] md:text-xs uppercase tracking-wide focus:outline-none cursor-pointer border shadow-sm transition-colors ${
                                      item.status === 'Repor' ? 'bg-red-200 text-red-900 border-red-300' : 'bg-green-200 text-green-900 border-green-300'
                                    }`}
                                  >
                                    <option value="Adequado">OK / Adequado</option>
                                    <option value="Repor">⚠️ Repor</option>
                                  </select>
                                </td>
                              </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {abaAtiva === 'voz' && (
          <div className="bg-white border border-gray-200 rounded-3xl p-4 md:p-6 shadow-sm">

            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-5 border-b border-gray-200">
              <div className="flex items-start gap-3">
                <div className="bg-orange-50 rounded-xl p-2.5 flex-shrink-0">
                  <Mic className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-black text-xl text-gray-900">Fila de revisão</h3>
                  <p className="text-sm text-gray-500 font-medium max-w-2xl mt-0.5">
                    Cada cartão é uma fala de cliente e o que o sistema entendeu dela. Dizer se
                    acertou é o que faz o pedido por voz melhorar — é assim que ele aprende.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Na fila</p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{falasVoz.length}</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">A confirmar</p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{exemplosPendentes.length}</p>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Na memória</p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{exemplosAtivos.length}</p>
                </div>

                <button
                  onClick={() => { setPainelMesasAberto(true); setMesaNoDetalhe(null); buscarSessoes(); }}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center hover:border-orange-400 hover:bg-orange-50 transition-colors group"
                  title="Ver e desconectar as mesas conectadas"
                >
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider group-hover:text-orange-600 flex items-center gap-1 justify-center">
                    <Smartphone className="w-3 h-3" /> Nas mesas
                  </p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{sessoesMesa.length}</p>
                </button>
                <button
                  onClick={buscarFalasVoz}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-3 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
                >
                  <RefreshCw className={`w-4 h-4 ${carregandoVoz ? 'animate-spin' : ''}`} /> Atualizar
                </button>
              </div>
            </div>

            {painelMesasAberto && (
              <div
                className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
                onClick={() => setPainelMesasAberto(false)}
              >
                <div
                  className="bg-white rounded-3xl p-5 md:p-6 shadow-xl w-full max-w-4xl max-h-[88vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-gray-100">
                    <div className="flex items-start gap-3">
                      <div className="bg-orange-50 rounded-xl p-2.5 flex-shrink-0">
                        <Smartphone className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-black text-xl text-gray-900">Mesas conectadas</h3>
                        <p className="text-sm text-gray-500 font-medium mt-0.5 max-w-xl">
                          Mesa acesa é mesa com celular conectado pelo QR code. Toque para ver
                          o uso e desconectar.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={buscarSessoes}
                        className="p-2 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200"
                        title="Atualizar"
                      >
                        <RefreshCw className={`w-5 h-5 ${carregandoSessoes ? 'animate-spin' : ''}`} />
                      </button>
                      <button
                        onClick={() => setPainelMesasAberto(false)}
                        className="p-2 bg-gray-100 rounded-full text-gray-800 hover:bg-gray-200"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {mesaNoDetalhe === null ? (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {NUMEROS_DAS_MESAS.map((numero) => {
                          const sessao = sessoesMesa.find((s) => s.mesa === numero);
                          const conectada = Boolean(sessao);
                          const noTeto = sessao ? sessao.falas_na_sessao >= tetoFalas : false;

                          return (
                            <button
                              key={numero}
                              disabled={!conectada}
                              onClick={() => setMesaNoDetalhe(numero)}
                              className={`relative border-2 rounded-2xl flex flex-col items-center justify-center p-5 transition-transform
                                ${!conectada
                                  ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                                  : noTeto
                                    ? 'bg-red-50 border-red-400 active:scale-95 shadow-md'
                                    : 'bg-green-50 border-green-400 active:scale-95 shadow-md'}`}
                            >
                              <span className={`text-[11px] font-bold uppercase tracking-widest mb-0.5 ${conectada ? 'text-green-800' : 'text-gray-500'}`}>
                                Mesa
                              </span>
                              <span className={`text-3xl font-black ${conectada ? 'text-gray-900' : 'text-gray-400'}`}>
                                {numero}
                              </span>
                              {conectada && (
                                <span className={`mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${noTeto ? 'text-red-700 bg-red-100' : 'text-green-800 bg-green-100'}`}>
                                  {sessao!.falas_na_sessao}/{tetoFalas} falas
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {sessoesMesa.length === 0 && !carregandoSessoes && (
                        <div className="text-center p-8 text-gray-500">
                          <WifiOff className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p className="font-bold">Nenhuma mesa conectada agora.</p>
                          <p className="text-sm">
                            A mesa acende quando alguém escaneia o QR code dela.
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-gray-400 font-medium mt-5 pt-4 border-t border-gray-100">
                        A sessão é da mesa: vários celulares na mesma mesa entram na mesma
                        comanda e contam como uma conexão só.
                      </p>
                    </>
                  ) : (() => {
                    const sessao = sessoesMesa.find((s) => s.mesa === mesaNoDetalhe);
                    if (!sessao) {
                      return (
                        <div className="text-center p-8 text-gray-500">
                          <p className="font-bold">A Mesa {mesaNoDetalhe} não está mais conectada.</p>
                          <button
                            onClick={() => setMesaNoDetalhe(null)}
                            className="mt-4 bg-gray-900 text-white font-bold px-5 py-2.5 rounded-xl"
                          >
                            Voltar
                          </button>
                        </div>
                      );
                    }

                    const desde = new Date(sessao.aberta_em);
                    const ate = new Date(sessao.expira_em);
                    const minutos = Math.max(0, Math.round((Date.now() - desde.getTime()) / 60000));
                    const horas = Math.floor(minutos / 60);
                    const noTeto = sessao.falas_na_sessao >= tetoFalas;
                    const hhmm = (d: Date) =>
                      d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div>
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-center gap-3">
                            <Wifi className="w-6 h-6 text-green-600" />
                            <h4 className="font-black text-2xl text-gray-900">Mesa {sessao.mesa}</h4>
                          </div>
                          <button
                            onClick={() => setMesaNoDetalhe(null)}
                            className="text-sm font-bold text-gray-500 hover:text-gray-900"
                          >
                            ← Todas as mesas
                          </button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                          <div className="bg-gray-50 rounded-xl p-3">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Conectada há</p>
                            <p className="font-black text-lg text-gray-900">
                              {horas > 0 ? `${horas}h${String(minutos % 60).padStart(2, '0')}` : `${minutos} min`}
                            </p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-3">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Entrou às</p>
                            <p className="font-black text-lg text-gray-900">{hhmm(desde)}</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-3">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Cai sozinha às</p>
                            <p className="font-black text-lg text-gray-900">{hhmm(ate)}</p>
                          </div>
                          <div className={`rounded-xl p-3 ${noTeto ? 'bg-red-50' : 'bg-gray-50'}`}>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Falas por voz</p>
                            <p className={`font-black text-lg ${noTeto ? 'text-red-700' : 'text-gray-900'}`}>
                              {sessao.falas_na_sessao}/{tetoFalas}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm text-gray-500 font-medium mb-5 flex items-center gap-2">
                          <Timer className="w-4 h-4 flex-shrink-0" />
                          {sessao.ultima_voz_em
                            ? `Última fala por voz às ${hhmm(new Date(sessao.ultima_voz_em))}.`
                            : 'Esta mesa abriu o cardápio mas ainda não pediu falando.'}
                        </p>

                        {noTeto && (
                          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-sm font-bold text-red-700">
                            Esta mesa gastou as {tetoFalas} falas e não consegue mais pedir por voz.
                            Liberar zera o contador sem precisar escanear o QR de novo.
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => agirNaMesa(sessao.mesa, 'liberar-falas')}
                            disabled={sessao.falas_na_sessao === 0}
                            className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition-colors"
                          >
                            <Mic className="w-4 h-4" /> Liberar falas por voz
                          </button>
                          <button
                            onClick={() => agirNaMesa(sessao.mesa, 'desconectar')}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition-colors"
                          >
                            <WifiOff className="w-4 h-4" /> Desconectar a mesa
                          </button>
                        </div>

                        <p className="text-xs text-gray-400 font-medium mt-4">
                          Desconectar tira todos os celulares desta mesa na hora. A comanda
                          e os pedidos já enviados <b>não</b> são apagados — o caixa fecha
                          a conta normalmente.
                        </p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {erroVoz && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 text-sm font-bold text-red-700">
                {erroVoz}
              </div>
            )}

            {carregandoVoz && falasVoz.length === 0 ? (
              <div className="text-center p-10 text-gray-500">
                <RefreshCw className="w-12 h-12 mx-auto mb-3 opacity-50 animate-spin" />
                <p className="font-bold text-lg">Carregando falas...</p>
              </div>
            ) : falasVoz.length === 0 ? (
              <div className="text-center p-10 text-gray-500">
                <Mic className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="font-bold text-lg">Nada para revisar</p>
                <p>Quando alguém pedir por voz, a fala aparece aqui.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {falasVoz.map((f) => {
                  const anotados = f.saida_validada?.adicionar ?? [];
                  const naoEntendi = f.saida_validada?.naoEntendi ?? [];
                  const suspeita = f.sinal === 'rejeitado' || f.sinal === 'parcial' || naoEntendi.length > 0;

                  return (
                    <div
                      key={f.id}
                      className={`p-5 rounded-2xl border space-y-4 ${
                        suspeita ? 'bg-orange-50/40 border-orange-200' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          {new Date(f.criado_em).toLocaleDateString('pt-BR')} ·{' '}
                          {new Date(f.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          {' · '}{f.modelo}
                          {f.latencia_ms ? ` · ${(f.latencia_ms / 1000).toFixed(1)}s` : ''}
                        </span>
                        {suspeita && (
                          <span className="text-[10px] font-black bg-orange-100 text-orange-700 px-3 py-1 rounded-full uppercase tracking-wide">
                            {f.sinal === 'rejeitado' ? 'Cliente apagou tudo'
                              : f.sinal === 'parcial' ? 'Cliente apagou parte'
                              : 'Não achou no cardápio'}
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">O cliente falou</p>
                        <p className="text-[15px] leading-relaxed text-gray-900 font-medium italic">“{f.fala}”</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Foi anotado</p>
                        {anotados.length === 0 ? (
                          <p className="text-sm text-gray-500 font-medium">Nada.</p>
                        ) : (
                          <ul className="space-y-1">
                            {anotados.map((item: ItemAnotadoPorVoz, i: number) => (
                              <li key={i} className="text-sm text-gray-800 font-medium">
                                {item.bruto?.quantidade ?? 1}x {item.exibicao?.nome}
                                {item.exibicao?.observacao ? ` (${item.exibicao.observacao})` : ''}
                                {item.faltando?.length ? (
                                  <span className="text-gray-400"> — faltou {item.faltando.join(' e ')}</span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        )}
                        {naoEntendi.length > 0 && (
                          <p className="text-sm text-orange-700 font-medium mt-1">
                            Não achou no cardápio: {naoEntendi.join('; ')}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">O sistema respondeu</p>
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {f.saida_validada?.resposta}
                        </p>
                      </div>

                      {corrigindoVoz === f.id ? (
                        <EditorDeSaida
                          itens={itensCorrecao}
                          setItens={setItensCorrecao}
                          resposta={respostaCorrecao}
                          setResposta={setRespostaCorrecao}
                          trechoPadrao={f.fala}
                          rotuloSalvar="Salvar correção"
                          aoSalvar={() => salvarCorrecaoVoz(f.id)}
                          aoCancelar={() => { setCorrigindoVoz(null); setErroVoz(null); }}
                        />
                      ) : (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            onClick={() => julgarFala(f.id, 'certo')}
                            className="text-xs font-bold px-3 py-2 rounded-lg border text-green-700 bg-green-50 border-green-200 hover:bg-green-100 transition-colors"
                          >
                            Estava certo
                          </button>
                          <button
                            onClick={() => abrirCorrecaoVoz(f)}
                            className="text-xs font-bold px-3 py-2 rounded-lg border text-orange-700 bg-orange-50 border-orange-200 hover:bg-orange-100 transition-colors"
                          >
                            Corrigir
                          </button>
                          <button
                            onClick={() => julgarFala(f.id, 'ignorado')}
                            className="text-xs font-bold px-3 py-2 rounded-lg border text-gray-500 bg-white border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            Ignorar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-start gap-3 mb-1">
                <div className="bg-orange-50 rounded-xl p-2.5 flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-black text-xl text-gray-900">Memória do modelo</h3>
                  <p className="text-sm text-gray-500 font-medium max-w-2xl mt-0.5">
                    Só o que estiver <b>na memória</b> chega ao modelo. Confirme cada exemplo
                    olhando se a fala, sozinha, sustenta o que ele ensina.
                  </p>
                </div>
              </div>

              {exemplosPendentes.length > 0 && (
                <div className="mt-5">
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2">
                    Aguardando confirmação · {exemplosPendentes.length}
                  </p>
                  <div className="space-y-3">
                    {exemplosPendentes.map(ex => {
                      const risco = avaliarExemplo({
                        fala: ex.fala,
                        carrinhoAntes: ex.carrinho_antes ?? [],
                        saidaCorreta: ex.saida_correta,
                      });
                      return (
                        <div key={ex.id} className="border border-gray-200 rounded-2xl p-4 bg-gray-50">
                          <p className="font-bold text-gray-900">&ldquo;{ex.fala}&rdquo;</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Carrinho na hora:{' '}
                            {(ex.carrinho_antes ?? []).length === 0
                              ? 'vazio'
                              : `${(ex.carrinho_antes ?? []).length} item(ns)`}
                            {' · '}ensina {risco.atributos} informação(ões) a partir de {risco.palavras} palavra(s)
                          </p>

                          <ul className="mt-2 space-y-0.5">
                            {(ex.saida_correta?.adicionar ?? []).map((it, i) => (
                              <li key={i} className="text-sm text-gray-700">
                                • {it.quantidade ?? 1}x{' '}
                                {PRODUTOS.find(p => p.id === it.idProduto)?.nome ?? it.idProduto ?? '?'}
                                {it.ponto ? ` — ${it.ponto}` : ''}
                              </li>
                            ))}
                            {(ex.saida_correta?.adicionar ?? []).length === 0 && (
                              <li className="text-sm text-gray-500">• não anota nada — só responde</li>
                            )}
                          </ul>

                          {risco.suspeito && (
                            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
                              <p className="text-xs font-black text-amber-800 uppercase tracking-wider mb-1">
                                Confira antes de confirmar
                              </p>
                              <p className="text-sm text-amber-900">{risco.motivo}</p>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2 mt-3">
                            <button
                              onClick={() => julgarExemplo(ex.id, 'confirmar')}
                              className="text-xs font-bold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition-colors"
                            >
                              Confirmar e ensinar
                            </button>
                            <button
                              onClick={() => julgarExemplo(ex.id, 'devolver')}
                              className="text-xs font-bold px-3 py-2 rounded-lg border text-gray-500 bg-white border-gray-200 hover:bg-gray-100 transition-colors"
                            >
                              Voltar para a fila
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5">
                <p className="text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2">
                  Na memória · {exemplosAtivos.length}
                </p>
                {exemplosAtivos.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Nada na memória ainda. Enquanto estiver vazia, o modelo responde só com as
                    regras do prompt.
                  </p>
                ) : (

                  <div className="space-y-3">
                    {exemplosAtivos.map(ex => {
                      const itens = ex.saida_correta?.adicionar ?? [];
                      return (
                        <div
                          key={ex.id}
                          className="border border-gray-200 rounded-xl p-3 bg-white"
                        >
                          <p className="text-sm font-bold text-gray-900">&ldquo;{ex.fala}&rdquo;</p>

                          <ul className="mt-1.5 space-y-0.5">
                            {itens.map((it, i) => (
                              <li key={i} className="text-sm text-gray-700">
                                • {it.quantidade ?? 1}x{' '}
                                {PRODUTOS.find(p => p.id === it.idProduto)?.nome ?? it.idProduto ?? '?'}
                                {it.ponto ? ` — ${it.ponto}` : ''}
                              </li>
                            ))}
                            {itens.length === 0 && (
                              <li className="text-sm text-gray-500">• não anota nada — só responde</li>
                            )}
                          </ul>

                          {ex.saida_correta?.resposta && (
                            <p className="mt-1.5 text-xs text-gray-500 italic">
                              Responde: &ldquo;{ex.saida_correta.resposta}&rdquo;
                            </p>
                          )}

                          {editandoExemplo === ex.id && (
                            <div className="mt-3">
                              <EditorDeSaida
                                itens={itensCorrecao}
                                setItens={setItensCorrecao}
                                resposta={respostaCorrecao}
                                setResposta={setRespostaCorrecao}
                                trechoPadrao={ex.fala}
                                rotuloSalvar="Salvar exemplo"
                                aoSalvar={() => salvarEdicaoExemplo(ex.id)}
                                aoCancelar={() => { setEditandoExemplo(null); setErroVoz(null); }}
                              />
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2 mt-2.5">

                            <button
                              onClick={() =>
                                editandoExemplo === ex.id
                                  ? setEditandoExemplo(null)
                                  : abrirEdicaoExemplo(ex)
                              }
                              className="text-xs font-bold px-3 py-1.5 rounded-lg border text-orange-700 bg-orange-50 border-orange-200 hover:bg-orange-100 transition-colors"
                            >
                              {editandoExemplo === ex.id ? 'Fechar edição' : 'Editar'}
                            </button>
                            <button
                              onClick={() => julgarExemplo(ex.id, 'desligar')}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg border text-gray-500 bg-white border-gray-200 hover:bg-gray-100 transition-colors"
                            >
                              Desligar
                            </button>

                            <button
                              onClick={() => julgarExemplo(ex.id, 'apagar')}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg border text-red-700 bg-red-50 border-red-200 hover:bg-red-100 transition-colors"
                            >
                              Apagar
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {abaAtiva === 'feedbacks' && (
          <div className="bg-white border border-gray-200 rounded-3xl p-4 md:p-6 shadow-sm">

            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-5 border-b border-gray-200">
              <div className="flex items-start gap-3">
                <div className="bg-orange-50 rounded-xl p-2.5 flex-shrink-0">
                  <Inbox className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-black text-xl text-gray-900">Recados anônimos</h3>
                  <p className="text-sm text-gray-500 font-medium max-w-2xl mt-0.5">
                    Enviados pela página /feedbacks. O formulário não pede nome, telefone nem
                    e-mail — não há como responder, e um recado que queira resposta traz o
                    contato no próprio texto.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Novos</p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{feedbacksNaoLidos}</p>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total</p>
                  <p className="font-black text-xl text-gray-900 leading-tight">{feedbacks.length}</p>
                </div>
                <button
                  onClick={buscarFeedbacks}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-3 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
                >
                  <RefreshCw className={`w-4 h-4 ${carregandoFeedbacks ? 'animate-spin' : ''}`} /> Atualizar
                </button>
              </div>
            </div>

            {carregandoFeedbacks && feedbacks.length === 0 ? (
              <div className="text-center p-10 text-gray-500">
                <RefreshCw className="w-12 h-12 mx-auto mb-3 opacity-50 animate-spin" />
                <p className="font-bold text-lg">Carregando recados...</p>
              </div>
            ) : feedbacks.length === 0 ? (
              <div className="text-center p-10 text-gray-500">
                <Inbox className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="font-bold text-lg">Nenhum recado ainda</p>
                <p>Quando alguém escrever pelo site, aparece aqui.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feedbacks.map((f) => (
                  <div
                    key={f.id}
                    className={`p-5 rounded-2xl border flex flex-col gap-3 transition-colors ${
                      f.lido ? 'bg-gray-50 border-gray-200' : 'bg-orange-50/40 border-orange-200'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        {new Date(f.criado_em).toLocaleDateString('pt-BR')} ·{' '}
                        {new Date(f.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {!f.lido && (
                        <span className="text-[10px] font-black bg-orange-100 text-orange-700 px-3 py-1 rounded-full uppercase tracking-wide">
                          Novo
                        </span>
                      )}
                    </div>

                    <p className={`text-[15px] leading-relaxed whitespace-pre-wrap ${f.lido ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                      {f.mensagem}
                    </p>

                    <button
                      onClick={() => marcarFeedbackLido(f.id, !f.lido)}
                      className={`mt-auto self-start text-xs font-bold px-3 py-2 rounded-lg border transition-colors ${
                        f.lido
                          ? 'text-gray-500 bg-white border-gray-200 hover:bg-gray-100'
                          : 'text-green-700 bg-green-50 border-green-200 hover:bg-green-100'
                      }`}
                    >
                      {f.lido ? 'Marcar como não lido' : 'Marcar como lido'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'financeiro' && !abaTrancada && (
          <AbaFinanceiro vendas={vendas} comissoesDia={comissoesDia} estoque={estoque} />
        )}

        {abaAtiva === 'historico' && !abaTrancada && (
          <div className="bg-white border border-gray-200 rounded-3xl p-4 md:p-6 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b-2 border-gray-200 text-gray-900 text-sm uppercase tracking-wider">
                    <th className="p-4 font-black">Data / Hora</th>
                    <th className="p-4 font-black">Mesa</th>
                    <th className="p-4 font-black">Pagamento</th>
                    <th className="p-4 font-black">Clima do Dia</th>
                    <th className="p-4 font-black text-right">Total</th>
                    <th className="p-4 font-black text-center">Taxa 10%</th>
                    <th className="p-4 font-black text-center">Del</th>
                  </tr>
                </thead>
                <tbody>
                  {vendasFiltradas.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-gray-500 font-bold">Nenhuma venda neste período.</td></tr>
                  ) : (
                    vendasFiltradas.map((venda) => (
                      <tr key={venda.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
                            <CalendarClock className="w-5 h-5 text-gray-500" />
                            {new Date(venda.criado_em).toLocaleDateString('pt-BR')} <span className="text-gray-300">|</span> {new Date(venda.criado_em).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </td>
                        <td className="p-4 font-black text-gray-800 text-lg">{venda.mesa}</td>
                        <td className="p-4">
                          <select
                            value={venda.forma_pagamento || ''}
                            onChange={(e) => atualizarPagamento(venda.id, e.target.value)}
                            className="font-bold p-2 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg focus:outline-none cursor-pointer shadow-sm text-sm"
                          >
                            <option value="PIX">PIX</option>
                            <option value="Cartão de Crédito">Cartão de Crédito</option>
                            <option value="Cartão de Débito">Cartão de Débito</option>
                            <option value="Dinheiro">Dinheiro</option>
                            <option value="Não Informado">Não Informado</option>
                          </select>
                        </td>
                        <td className="p-4">
                          <select
                            value={venda.clima_condicao || ''}
                            onChange={(e) => atualizarClimaEmLote(e.target.value, venda.criado_em)}
                            className={`font-bold p-2 rounded-lg border focus:outline-none cursor-pointer shadow-sm text-sm ${venda.clima_condicao ? 'bg-orange-50 border-orange-200 text-orange-800' : 'bg-gray-50 border-gray-300 text-gray-600'}`}
                          >
                            <option value="">☁️ Informar...</option>
                            <option value="Ensolarado">☀️ Ensolarado</option>
                            <option value="Nublado">☁️ Nublado</option>
                            <option value="Chuvoso">🌧️ Chuvoso</option>
                            <option value="Frio">❄️ Frio</option>
                          </select>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1">
                            <span className="font-black text-green-700 text-lg">R$</span>
                            <input
                              key={`total-${venda.id}-${venda.taxa_servico_paga !== false}`}
                              type="number"
                              step="0.01"
                              defaultValue={totalPago(venda).toFixed(2)}
                              onBlur={(e) => atualizarValorVenda(venda.id, Number(brutoParaLiquido(parseFloat(e.target.value), venda).toFixed(2)))}
                              className="w-24 font-black text-green-700 text-lg text-right bg-green-50 border border-green-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                            />
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => atualizarTaxaServico(venda.id, !venda.taxa_servico_paga)}
                            title={venda.taxa_servico_paga !== false ? 'Taxa paga — clique para marcar como não paga' : 'Taxa não paga — clique para marcar como paga'}
                            className={`px-3 py-1.5 rounded-lg font-black text-xs transition-colors border-2 ${venda.taxa_servico_paga !== false ? 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100' : 'bg-red-50 text-red-600 border-red-300 hover:bg-red-100'}`}
                          >
                            {venda.taxa_servico_paga !== false ? 'Paga' : 'Não paga'}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={() => setVendaExpandida(venda)} className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors" title="Ver Comanda">
                              <ReceiptText className="w-5 h-5" />
                            </button>
                            <button onClick={() => removerVenda(venda.id)} className="p-2 text-gray-400 hover:text-red-700 hover:bg-red-100 rounded-lg transition-colors" title="Remover">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {vendaExpandida && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="font-black text-xl text-gray-900">Comanda Mesa {vendaExpandida.mesa}</h3>
              <button onClick={() => setVendaExpandida(null)} className="p-2 bg-gray-200 rounded-full text-gray-800 hover:bg-gray-300 transition-colors">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto max-h-[50vh] bg-white">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Itens Consumidos</h4>
              {vendaExpandida.itens && vendaExpandida.itens.length > 0 ? (
                <ul className="space-y-3">
                  {vendaExpandida.itens.map((item: any, idx: number) => (
                    <li key={idx} className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="font-bold text-gray-800 text-sm">{item.quantidade}x {item.nome}</span>
                      <span className="text-gray-500 font-black text-sm">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-gray-400 font-medium">Nenhum item detalhado nesta venda.</p>
              )}
            </div>
            <div className="p-5 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
              <span className="font-bold text-gray-500 uppercase text-sm">Valor Final</span>
              <span className="font-black text-3xl text-green-700">R$ {totalPago(vendaExpandida).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {modalComissaoAberto && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <HandCoins className="w-6 h-6 text-emerald-600" /> Comissão do Dia
              </h3>
              <button onClick={() => setModalComissaoAberto(false)} className="p-2 bg-gray-200 rounded-full text-gray-800 hover:bg-gray-300 transition-colors">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm font-bold text-gray-500">
                Período: {dataInicio === dataFim
                  ? new Date(dataInicio + 'T12:00:00').toLocaleDateString('pt-BR')
                  : `${new Date(dataInicio + 'T12:00:00').toLocaleDateString('pt-BR')} – ${new Date(dataFim + 'T12:00:00').toLocaleDateString('pt-BR')}`}
              </p>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex justify-between items-center">
                <span className="font-bold text-emerald-800 text-sm uppercase tracking-wide">10% do dia (pago)</span>
                <span className="font-black text-emerald-700 text-2xl">R$ {totalDezPorcentoDia.toFixed(2)}</span>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Comissão a distribuir (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={valorComissao}
                  onChange={(e) => setValorComissao(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 p-3 rounded-xl font-bold text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nº de Pessoas</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={numFuncionarios}
                  onChange={(e) => setNumFuncionarios(e.target.value)}
                  placeholder="Ex: 4"
                  className="w-full bg-gray-50 border border-gray-300 p-3 rounded-xl font-bold text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div className="bg-gray-900 text-white rounded-xl p-4 flex justify-between items-center">
                <span className="font-bold text-sm uppercase tracking-wide">Valor por pessoa</span>
                <span className="font-black text-2xl">R$ {comissaoPorFuncionario.toFixed(2)}</span>
              </div>
            </div>
            <div className="p-5 border-t border-gray-200 bg-gray-50">
              <button onClick={salvarComissao} className="w-full p-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Salvar Comissão
              </button>
            </div>
          </div>
        </div>
      )}

      {mesaSelecionadaCaixa !== null && (
        <div className="hidden">
          <div ref={cupomRef}>
            <div className="text-center">
              <div className="font-bold" style={{ fontSize: '14px' }}>RANCHO AROEIRA RESTAURANTE</div>
              <div>CNPJ: 58.510.855/0001-42</div>
              <div>BR 356 KM 174 - Curva de Grussaí - RJ</div>
              <div>I.E.: ISENTO</div>
            </div>

            <div className="border-dashed"></div>
            <div className="text-center font-bold" style={{ fontSize: '11px' }}>
              Documento Auxiliar de Conferência
              <br/>Mesa {mesaSelecionadaCaixa}
            </div>
            <div className="border-dashed"></div>

            <div className="font-bold" style={{ fontSize: '11px', marginBottom: '4px' }}>
              # COD DESCRICAO<br/>
              <span style={{ paddingLeft: '20px' }}>QTD UN X VL UN (R$)</span>
              <span style={{ float: 'right' }}>VL TOT (R$)</span>
            </div>

            <div className="border-dashed" style={{ marginTop: '0' }}></div>

            <div style={{ fontSize: '11px' }}>
              {(comandasCaixa[mesaSelecionadaCaixa] || []).map((item, idx) => (
                <div key={idx} className="item-row">
                  <div>{String(idx + 1).padStart(3, '0')} {String(idx + 101).padStart(4, '0')} {item.nome}</div>
                  <div className="item-calc">
                    <span>{item.quantidade} UN X {item.preco.toFixed(2).replace('.', ',')}</span>
                    <span>{(item.preco * item.quantidade).toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              ))}

              {incluirTaxa && (
                <div className="item-row">
                  <div>999 9999 TAXA DE SERVICO (10%)</div>
                  <div className="item-calc">
                    <span>1 UN X {((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * 0.1).toFixed(2).replace('.', ',')}</span>
                    <span>{((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * 0.1).toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-dashed"></div>

            <div style={{ fontSize: '11px' }}>
              <div className="flex-between">
                <span>Qtde. total de itens</span>
                <span>
                  {(comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.quantidade, 0) + (incluirTaxa ? 1 : 0)}
                </span>
              </div>
              <div className="flex-between font-bold" style={{ fontSize: '13px', marginTop: '4px' }}>
                <span>Valor total R$</span>
                <span>{((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * (incluirTaxa ? 1.1 : 1)).toFixed(2).replace('.', ',')}</span>
              </div>
            </div>

            <div className="border-dashed"></div>

            <div style={{ fontSize: '11px' }}>
              <div className="flex-between font-bold">
                <span>FORMA DE PAGAMENTO</span>
                <span>VALOR PAGO R$</span>
              </div>
              <div className="flex-between">
                <span>{formaPagamentoCaixa.toUpperCase()}</span>
                <span>{((comandasCaixa[mesaSelecionadaCaixa] || []).reduce((a, b) => a + b.preco * b.quantidade, 0) * (incluirTaxa ? 1.1 : 1)).toFixed(2).replace('.', ',')}</span>
              </div>
            </div>

            <div className="border-dashed"></div>

            <div className="text-center" style={{ fontSize: '11px', marginTop: '10px' }}>
              <div>DATA: {new Date().toLocaleDateString('pt-BR')} HORA: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
              <br/>
              <div className="font-bold"></div>
              <div></div>
            </div>

            <div style={{ height: '30px' }}></div>
          </div>
        </div>
      )}
    </div>
  );
}