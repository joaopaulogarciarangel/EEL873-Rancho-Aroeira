'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Produto } from '@/data/cardapio';
import { acompanhamentosDoCliente, exigePonto, limiteAcompanhamentos, PONTOS_CARNE } from '@/data/opcoes';
import { formatarBRL, montarNome, montarObservacao, montarIdFinal, saborDoCardapio } from '@/lib/pedido';
import type { ItemBruto, ItemPedido } from '@/lib/pedido';


export interface EscolhaParcial {
  idOpcao?: string;
  ponto?: string;
  acomps?: Record<string, number>;
  sabor?: string;
}

interface Props {
  produto: Produto;
  aoFechar: () => void;
  
  aoAdicionar: (item: Omit<ItemPedido, 'uid' | 'quantidade'>, bruto: ItemBruto) => void;
  inicial?: EscolhaParcial;
}


export default function ModalMontagem({ produto, aoFechar, aoAdicionar, inicial }: Props) {
  const opcoes = produto.opcoesTamanho ?? [];
  
  
  
  
  const [idOpcao, setIdOpcao] = useState(
    inicial ? (inicial.idOpcao ?? '') : (opcoes[0]?.idOpcao ?? ''),
  );
  const [ponto, setPonto] = useState(inicial?.ponto ?? '');
  const [acomps, setAcomps] = useState<Record<string, number>>(inicial?.acomps ?? {});
  const sabores = produto.sabores ?? [];
  
  const [sabor, setSabor] = useState(saborDoCardapio(produto, inicial?.sabor ?? ''));

  const listaAcomp = acompanhamentosDoCliente(produto.categoria);
  const pontoObrigatorio = exigePonto(produto.categoria);
  const limite = limiteAcompanhamentos(produto.categoria);

  const opcaoAtual = opcoes.find((o) => o.idOpcao === idOpcao);
  const preco = opcaoAtual?.preco ?? produto.preco;

  const totalAcomps = useMemo(
    () => Object.values(acomps).reduce((a, b) => a + b, 0),
    [acomps],
  );

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', aoTeclar);
    };
  }, [aoFechar]);

  const noLimite = limite > 0 && totalAcomps >= limite;

  const mudarAcomp = (nome: string, delta: number) =>
    setAcomps((prev) => {
      const atual = prev[nome] ?? 0;
      const proximo = Math.max(0, atual + delta);
      
      if (delta > 0 && limite > 0) {
        const total = Object.values(prev).reduce((a, b) => a + b, 0);
        if (total >= limite) return prev;
      }
      return { ...prev, [nome]: proximo };
    });

  const faltaTamanho = opcoes.length > 0 && !opcaoAtual;
  const faltaPonto = pontoObrigatorio && ponto === '';
  const faltaSabor = sabores.length > 0 && !sabor;
  const podeAdicionar = !faltaTamanho && !faltaPonto && !faltaSabor;

  const confirmar = () => {
    if (!podeAdicionar) return;
    aoAdicionar(
      {
        idProduto: montarIdFinal(produto.id, opcaoAtual?.idOpcao),
        nome: montarNome(produto, opcaoAtual?.rotulo),
        preco,
        observacao: montarObservacao(ponto, acomps, sabor),
        setor: produto.setor,
      },
      {
        idProduto: produto.id,
        idOpcao: opcaoAtual?.idOpcao,
        ponto: ponto || undefined,
        acomps,
        quantidade: 1,
        ...(sabor ? { sabor } : {}),
      },
    );
    aoFechar();
  };

  return (
    <div className="montagem" role="dialog" aria-modal="true" aria-label={`Montar ${produto.nome}`}>
      <div className="montagem__scrim" onClick={aoFechar} />

      <div className="montagem__caixa">
        <header className="montagem__topo">
          <div>
            <span className="t-label">{produto.categoria}</span>
            <h3>{produto.nome}</h3>
          </div>
          <button className="montagem__x" onClick={aoFechar} aria-label="Fechar">✕</button>
        </header>

        <div className="montagem__corpo">
          {produto.descricao && !/anote/i.test(produto.descricao) && (
            <p className="montagem__desc">{produto.descricao}</p>
          )}

          {opcoes.length > 0 && (
            <fieldset className="montagem__bloco">
              <legend className="t-label">Tamanho</legend>
              <div className="montagem__opcoes">
                {opcoes.map((o) => (
                  <button
                    key={o.idOpcao}
                    className={`chip${idOpcao === o.idOpcao ? ' is-on' : ''}`}
                    onClick={() => setIdOpcao(o.idOpcao)}
                    aria-pressed={idOpcao === o.idOpcao}
                  >
                    {o.rotulo}
                    <small>{formatarBRL(o.preco)}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {pontoObrigatorio && (
            <fieldset className="montagem__bloco">
              <legend className="t-label">
                Ponto da carne <span className="montagem__req">obrigatório</span>
              </legend>
              <div className="montagem__opcoes">
                {PONTOS_CARNE.map((p) => (
                  <button
                    key={p}
                    className={`chip${ponto === p ? ' is-on' : ''}`}
                    onClick={() => setPonto(p)}
                    aria-pressed={ponto === p}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {sabores.length > 0 && (
            <fieldset className="montagem__bloco">
              <legend className="t-label">
                Sabor <span className="montagem__req">obrigatório</span>
              </legend>
              <div className="montagem__opcoes">
                {sabores.map((s) => (
                  <button
                    key={s}
                    className={`chip${sabor === s ? ' is-on' : ''}`}
                    onClick={() => setSabor(s)}
                    aria-pressed={sabor === s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {listaAcomp.length > 0 && (
          <fieldset className="montagem__bloco">
            <legend className="t-label">
              Acompanhamentos
              {limite > 0 ? (
                <span className={`montagem__conta${noLimite ? ' is-cheio' : ''}`}>
                  {totalAcomps} de {limite}
                </span>
              ) : (
                totalAcomps > 0 && <span className="montagem__conta">{totalAcomps} escolhidos</span>
              )}
            </legend>
            <ul className="acomps">
              {listaAcomp.map((nome) => {
                const qtd = acomps[nome] ?? 0;
                return (
                  <li key={nome} className={qtd > 0 ? 'is-on' : undefined}>
                    <span>{nome}</span>
                    <div className="stepper">
                      <button onClick={() => mudarAcomp(nome, -1)} disabled={qtd === 0}
                        aria-label={`Menos ${nome}`}>−</button>
                      <b>{qtd}</b>
                      <button
                        onClick={() => mudarAcomp(nome, 1)}
                        disabled={noLimite}
                        aria-label={`Mais ${nome}`}
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          )}
        </div>

        <footer className="montagem__pe">
          <div className="montagem__preco">
            <span className="t-label">Total do item</span>
            
            <b>{faltaTamanho ? '—' : formatarBRL(preco)}</b>
          </div>
          <button className="btn btn--pedra" onClick={confirmar} disabled={!podeAdicionar}>
            {faltaTamanho ? 'Escolha o tamanho' : faltaPonto ? 'Escolha o ponto'
              : faltaSabor ? 'Escolha o sabor' : 'Adicionar'}
          </button>
        </footer>
      </div>
    </div>
  );
}
