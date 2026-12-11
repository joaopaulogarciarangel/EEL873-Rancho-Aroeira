'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { CATEGORIAS, PRODUTOS, type Produto } from '@/data/cardapio';
import { exigePonto, precisaMontagem } from '@/data/opcoes';
import {
  alterarQuantidade, formatarBRL, montarIdFinal, montarNome, montarObservacao, novoUid,
  quantidadeTotal, type ItemBruto, type ItemPedido,
} from '@/lib/pedido';
import ModalMontagem, { type EscolhaParcial } from './ModalMontagem';
import GavetaComanda from './GavetaComanda';
import PainelVoz, { vozDisponivel, type ItemDeVozCliente } from './PainelVoz';


const FOTOS: Record<string, string> = {
  c1: '/site/cardapio/picanha.jpg',
  c3: '/site/cardapio/lomo.jpg',
  c4: '/site/cardapio/chorizo.jpg',
};


function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}


function descricaoPublica(descricao?: string) {
  if (!descricao) return '';
  return /anote/i.test(descricao) ? '' : descricao;
}

function precoDe(p: Produto) {
  if (p.opcoesTamanho?.length) {
    const menor = Math.min(...p.opcoesTamanho.map((o) => o.preco));
    return { valor: menor, prefixo: 'a partir de ' };
  }
  return { valor: p.preco, prefixo: '' };
}


type ItemCarrinho = ItemPedido & {
  bruto: ItemBruto;
  faltando?: string[];
  trecho?: string;
};


interface Montagem {
  produto: Produto;
  inicial?: EscolhaParcial;
  
  substituir?: string;
}

export default function CardapioCliente({
  podePedir,
  mesa,
  podeVoz = false,
}: {
  podePedir: boolean;
  mesa?: number;
  
  podeVoz?: boolean;
}) {
  const router = useRouter();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string>('');
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [comanda, setComanda] = useState<ItemPedido[]>([]);
  const [montando, setMontando] = useState<Montagem | null>(null);
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const [vozAberta, setVozAberta] = useState(false);
  const [vozOk, setVozOk] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  
  const uidsPorFala = useRef(new Map<string, string[]>());

  
  
  useEffect(() => setVozOk(podeVoz && vozDisponivel()), [podeVoz]);

  const carregarComanda = useCallback(async () => {
    if (!podePedir) return;
    try {
      const r = await fetch('/api/mesa/comanda', { cache: 'no-store' });
      const j = await r.json();
      setComanda(Array.isArray(j.itens) ? j.itens : []);
      
      
      if (j.aberta === false) router.refresh();
    } catch {
    }
  }, [podePedir, router]);

  
  useEffect(() => {
    if (!podePedir) return;
    carregarComanda();

    const id = setInterval(carregarComanda, 10_000);
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') carregarComanda();
    };

    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener('focus', carregarComanda);
    window.addEventListener('online', carregarComanda);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener('focus', carregarComanda);
      window.removeEventListener('online', carregarComanda);
    };
  }, [carregarComanda, podePedir]);

  
  const relatarVoz = async (enviados: ItemCarrinho[]) => {
    const registradas = uidsPorFala.current;
    if (registradas.size === 0) return;

    const sobreviveram = new Set(enviados.map((i) => i.uid));
    const falas = [...registradas.entries()].map(([idFala, uids]) => {
      const uidsRejeitados = uids.filter((u) => !sobreviveram.has(u));
      const sinal =
        uidsRejeitados.length === 0
          ? 'aceito'
          : uidsRejeitados.length === uids.length
            ? 'rejeitado'
            : 'parcial';
      return { idFala, sinal, uidsRejeitados };
    });

    
    
    registradas.clear();

    try {
      await fetch('/api/mesa/voz/sinal', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ falas }),
      });
    } catch {
    }
  };

  const enviarPedido = async () => {
    if (carrinho.length === 0 || enviando) return;
    
    
    if (carrinho.some((i) => i.faltando?.length)) {
      setAviso('Complete os itens marcados antes de enviar.');
      return;
    }
    setEnviando(true);
    setAviso(null);
    try {
      const resposta = await fetch('/api/mesa/pedido', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          itens: carrinho.map((i) => ({ ...i.bruto, quantidade: i.quantidade })),
        }),
      });
      const corpo = await resposta.json();

      if (!resposta.ok) {
        setAviso(corpo?.erro ?? 'Não foi possível enviar. Chame o garçom.');
        if (resposta.status === 401) router.refresh();
        return;
      }

      
      
      
      void relatarVoz(carrinho);

      setCarrinho([]);
      setGavetaAberta(false);
      setAviso('Pedido enviado para a cozinha.');
      await carregarComanda();
    } catch {
      setAviso('Sem conexão. Tente de novo ou chame o garçom.');
    } finally {
      setEnviando(false);
    }
  };

  const buscaNorm = normalizar(busca.trim());

  const porCategoria = useMemo(() => {
    const visiveis = PRODUTOS.filter((p) => {
      if (categoria && p.categoria !== categoria) return false;
      if (!buscaNorm) return true;
      return normalizar(`${p.nome} ${p.descricao ?? ''}`).includes(buscaNorm);
    });
    return CATEGORIAS
      .map((c) => ({ categoria: c, itens: visiveis.filter((p) => p.categoria === c) }))
      .filter((g) => g.itens.length > 0);
  }, [buscaNorm, categoria]);

  const totalItens = quantidadeTotal(carrinho) + quantidadeTotal(comanda);

  
  const adicionar = (item: Omit<ItemPedido, 'uid' | 'quantidade'>, bruto: ItemBruto) =>
    setCarrinho((prev) => {
      const i = prev.findIndex(
        (x) => x.idProduto === item.idProduto && x.observacao === item.observacao,
      );
      if (i >= 0) {
        const copia = [...prev];
        copia[i] = { ...copia[i], quantidade: copia[i].quantidade + 1 };
        return copia;
      }
      return [...prev, { ...item, uid: novoUid(), quantidade: 1, bruto }];
    });

  
  const substituir = (
    uid: string,
    item: Omit<ItemPedido, 'uid' | 'quantidade'>,
    bruto: ItemBruto,
  ) =>
    setCarrinho((prev) =>
      prev.map((x) =>
        x.uid === uid
          ? { ...x, ...item, bruto: { ...bruto, quantidade: x.quantidade }, faltando: [] }
          : x,
      ),
    );

  
  const completar = (uid: string) => {
    const item = carrinho.find((x) => x.uid === uid);
    const produto = item && PRODUTOS.find((p) => p.id === item.bruto.idProduto);
    if (!item || !produto) return;

    setGavetaAberta(false);
    setMontando({
      produto,
      substituir: uid,
      inicial: {
        idOpcao: item.bruto.idOpcao,
        ponto: item.bruto.ponto,
        acomps: item.bruto.acomps,
        sabor: item.bruto.sabor,
      },
    });
  };

  
  const aplicarVoz = useCallback(
    (leitura: {
      adicionar: ItemDeVozCliente[];
      remover: string[];
      ajustar: Array<{
        uid: string;
        ponto?: string;
        quantidade?: number;
        acomps?: Record<string, number>;
        sabor?: string;
      }>;
      idFala?: string;
    }) => {
      if (leitura.idFala && leitura.adicionar.length) {
        uidsPorFala.current.set(
          leitura.idFala,
          leitura.adicionar.map((v) => v.uid),
        );
      }

      setCarrinho((prev) => {
        const fora = new Set(leitura.remover);
        let proximo = prev.filter((i) => !fora.has(i.uid));

        proximo = proximo.map((i) => {
          const ajuste = leitura.ajustar.find((a) => a.uid === i.uid);
          if (!ajuste) return i;

          
          
          
          const produto = PRODUTOS.find((p) => p.id === i.bruto.idProduto);
          const aceitaPonto = produto ? exigePonto(produto.categoria) : false;
          const bruto = {
            ...i.bruto,
            ponto: aceitaPonto ? (ajuste.ponto ?? i.bruto.ponto) : undefined,
            
            
            
            acomps: ajuste.acomps ?? i.bruto.acomps,
            
            sabor: produto?.sabores?.length ? (ajuste.sabor ?? i.bruto.sabor) : undefined,
          };
          const quantidade = ajuste.quantidade ?? i.quantidade;
          return {
            ...i,
            bruto: { ...bruto, quantidade },
            quantidade,
            observacao: montarObservacao(bruto.ponto ?? '', bruto.acomps ?? {}, bruto.sabor ?? ''),
            
            faltando: (i.faltando ?? []).filter(
              (f) => !(f === 'ponto' && bruto.ponto) && !(f === 'sabor' && bruto.sabor),
            ),
          };
        });

        const novos: ItemCarrinho[] = leitura.adicionar.map((v) => ({
          ...v.exibicao,
          uid: v.uid,
          quantidade: v.bruto.quantidade || 1,
          bruto: v.bruto,
          faltando: v.faltando,
          trecho: v.trecho,
        }));

        return [...proximo, ...novos];
      });
    },
    [],
  );

  const aoTocarMais = (p: Produto) => {
    if (precisaMontagem(p.categoria) || p.opcoesTamanho?.length || p.sabores?.length) {
      setMontando({ produto: p });
      return;
    }
    adicionar(
      {
        idProduto: montarIdFinal(p.id),
        nome: montarNome(p),
        preco: p.preco,
        observacao: '',
        setor: p.setor,
      },
      { idProduto: p.id, quantidade: 1 },
    );
  };

  return (
    <div className="cardapio">
      <div className="cardapio__barra">
        <div className="cardapio__busca">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar prato, bebida, acompanhamento…"
            aria-label="Buscar no cardápio"
          />
          {busca && (
            <button onClick={() => setBusca('')} aria-label="Limpar busca">✕</button>
          )}
        </div>

        <div className="cardapio__chips" role="tablist" aria-label="Categorias">
          <button
            role="tab"
            aria-selected={categoria === ''}
            className={`chip${categoria === '' ? ' is-on' : ''}`}
            onClick={() => setCategoria('')}
          >
            Tudo
          </button>
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={categoria === c}
              className={`chip${categoria === c ? ' is-on' : ''}`}
              onClick={() => setCategoria(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {porCategoria.length === 0 && (
        <p className="cardapio__vazio">
          Nada encontrado para <b>“{busca}”</b>.
        </p>
      )}

      {porCategoria.map(({ categoria: nome, itens }) => (
        <section key={nome} className="grupo">
          <h2 className="grupo__titulo">
            {nome} <span>{itens.length}</span>
          </h2>

          <ul className="itens">
            {itens.map((p) => {
              const { valor, prefixo } = precoDe(p);
              const foto = FOTOS[p.id];
              const desc = descricaoPublica(p.descricao);
              return (
                <li key={p.id} className="item">
                  <div className="item__foto">
                    {foto ? (
                      <Image src={foto} alt={p.nome} width={200} height={200} sizes="88px" />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"
                        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 16h16M6 16l1.5-4h9L18 16M9 12V8m3 4V7m3 5V9" />
                      </svg>
                    )}
                  </div>

                  <div className="item__texto">
                    <h3 className="item__nome">{p.nome}</h3>
                    {desc && <p className="item__desc">{desc}</p>}
                    <p className="item__preco">
                      {prefixo && <em>{prefixo}</em>}
                      {formatarBRL(valor)}
                    </p>
                  </div>

                  {podePedir && (
                    <button
                      className="item__mais"
                      onClick={() => aoTocarMais(p)}
                      aria-label={`Adicionar ${p.nome}`}
                    >
                      +
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {podePedir && vozOk && (
        <button
          className="flutuante-voz"
          onClick={() => setVozAberta(true)}
          aria-label="Pedir por voz"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
          </svg>
        </button>
      )}

      {podePedir && totalItens > 0 && (
        <button
          className="flutuante"
          onClick={() => {
            carregarComanda(); 
            setGavetaAberta(true);
          }}
        >
          <span className="flutuante__conta">{totalItens}</span>
          Ver comanda
          <b>{formatarBRL(carrinho.reduce((t, i) => t + i.preco * i.quantidade, 0))}</b>
        </button>
      )}

      {montando && (
        <ModalMontagem
          produto={montando.produto}
          inicial={montando.inicial}
          aoFechar={() => setMontando(null)}
          aoAdicionar={(item, bruto) =>
            montando.substituir
              ? substituir(montando.substituir, item, bruto)
              : adicionar(item, bruto)
          }
        />
      )}

      {vozAberta && (
        <PainelVoz
          carrinho={carrinho.map((i) => ({
            uid: i.uid,
            nome: i.nome,
            observacao: i.observacao,
            quantidade: i.quantidade,
            idProduto: i.bruto.idProduto,
            
            
            preco: i.preco,
          }))}
          aoInterpretar={aplicarVoz}
          aoFechar={() => setVozAberta(false)}
          aoVerComanda={() => {
            setVozAberta(false);
            carregarComanda(); 
            setGavetaAberta(true);
          }}
        />
      )}

      {aviso && (
        <div className="tostada" role="status" onClick={() => setAviso(null)}>
          {aviso}
        </div>
      )}

      {gavetaAberta && (
        <GavetaComanda
          carrinho={carrinho}
          comanda={comanda}
          mesa={mesa}
          enviando={enviando}
          aoFechar={() => setGavetaAberta(false)}
          aoAlterar={(uid, delta) =>
            setCarrinho((prev) => alterarQuantidade(prev, uid, delta) as ItemCarrinho[])
          }
          aoCompletar={completar}
          aoEnviar={enviarPedido}
        />
      )}
    </div>
  );
}
