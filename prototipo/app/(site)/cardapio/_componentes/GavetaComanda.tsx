'use client';

import { useEffect } from 'react';
import { formatarBRL, subtotal, type ItemPedido } from '@/lib/pedido';


type ItemDoCarrinho = ItemPedido & { faltando?: string[]; trecho?: string };

interface Props {
  carrinho: ItemDoCarrinho[];
  comanda: ItemPedido[];
  mesa?: number;
  enviando: boolean;
  aoFechar: () => void;
  aoAlterar: (uid: string, delta: number) => void;
  aoCompletar: (uid: string) => void;
  aoEnviar: () => void;
}


export default function GavetaComanda({
  carrinho, comanda, mesa, enviando, aoFechar, aoAlterar, aoCompletar, aoEnviar,
}: Props) {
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

  const totalCarrinho = subtotal(carrinho);
  const totalComanda = subtotal(comanda);
  const totalGeral = totalCarrinho + totalComanda;

  
  
  const incompletos = carrinho.filter((i) => i.faltando?.length);

  return (
    <div className="gaveta" role="dialog" aria-modal="true" aria-label="Sua comanda">
      <div className="gaveta__scrim" onClick={aoFechar} />

      <aside className="gaveta__painel">
        <header className="gaveta__topo">
          <div>
            <span className="t-label">{mesa ? `Mesa ${mesa}` : 'Sua seleção'}</span>
            <h3>Comanda</h3>
          </div>
          <button className="gaveta__x" onClick={aoFechar} aria-label="Fechar">✕</button>
        </header>

        <div className="gaveta__corpo">
          {carrinho.length === 0 && comanda.length === 0 && (
            <p className="gaveta__vazia">
              Nada por aqui ainda. Toque no <b>+</b> de um item para começar.
            </p>
          )}

          {carrinho.length > 0 && (
            <section className="gaveta__bloco">
              <h4 className="t-label">Novo pedido</h4>
              <ul className="linhas">
                {carrinho.map((i) => {
                  const falta = i.faltando ?? [];
                  return (
                    <li key={i.uid} className={falta.length ? 'is-incompleto' : undefined}>
                      <div className="linhas__info">
                        <span className="linhas__nome">{i.nome}</span>
                        {i.observacao && <span className="linhas__obs">{i.observacao}</span>}
                        {i.trecho && <span className="linhas__trecho">você disse: “{i.trecho}”</span>}
                        {falta.length > 0 ? (
                          <button className="linhas__falta" onClick={() => aoCompletar(i.uid)}>
                            Falta {falta.join(' e ')} — toque para escolher
                          </button>
                        ) : (
                          <span className="linhas__preco">{formatarBRL(i.preco * i.quantidade)}</span>
                        )}
                      </div>
                      <div className="stepper">
                        <button onClick={() => aoAlterar(i.uid, -1)} aria-label={`Menos ${i.nome}`}>−</button>
                        <b>{i.quantidade}</b>
                        <button onClick={() => aoAlterar(i.uid, 1)} aria-label={`Mais ${i.nome}`}>+</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {comanda.length > 0 && (
            <section className="gaveta__bloco">
              <h4 className="t-label">Já pedido</h4>
              <ul className="linhas linhas--fixas">
                {comanda.map((i) => (
                  <li key={i.uid}>
                    <div className="linhas__info">
                      <span className="linhas__nome">{i.quantidade}× {i.nome}</span>
                      {i.observacao && <span className="linhas__obs">{i.observacao}</span>}
                      <span className="linhas__preco">{formatarBRL(i.preco * i.quantidade)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <footer className="gaveta__pe">
          <div className="gaveta__total">
            <span>Total da mesa</span>
            <b>{formatarBRL(totalGeral)}</b>
          </div>
          <button
            className="btn btn--pedra btn--block"
            onClick={aoEnviar}
            disabled={carrinho.length === 0 || enviando || incompletos.length > 0}
          >
            {enviando
              ? 'Enviando…'
              : carrinho.length === 0
                ? 'Nada para enviar'
                : incompletos.length > 0
                  ? `Complete ${incompletos.length} ${incompletos.length === 1 ? 'item' : 'itens'}`
                  : 'Enviar para a cozinha'}
          </button>
        </footer>
      </aside>
    </div>
  );
}
