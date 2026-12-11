'use client';

import { useState, useSyncExternalStore } from 'react';
import { linkEmail, linkWhatsApp } from '@/lib/local';
import { HORARIOS_RESERVA, proximosServicos, type Servico } from '@/lib/horario';



const PESSOAS = [2, 3, 4, 5, 6, 8, 10] as const;
const RECADO_MAX = 200;


const SEM_SERVICOS: Servico[] = [];
let cacheServicos: Servico[] | null = null;


const assinar = () => () => {};
const lerNoCliente = () => (cacheServicos ??= proximosServicos(6));
const lerNoServidor = () => SEM_SERVICOS;

export default function FormularioReserva() {
  const servicos = useSyncExternalStore(assinar, lerNoCliente, lerNoServidor);

  const [diaTocado, setDiaTocado] = useState('');
  const [hora, setHora] = useState('');
  const [pessoas, setPessoas] = useState(0);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [recado, setRecado] = useState('');

  
  
  const dia = diaTocado || servicos[0]?.iso || '';
  const servicoEscolhido = servicos.find((s) => s.iso === dia);
  const completo = Boolean(servicoEscolhido && hora && pessoas > 0 && nome.trim().length > 1);

  
  
  const quando = servicoEscolhido
    ? `${servicoEscolhido.diaCompleto}, ${servicoEscolhido.data} às ${hora}`
    : '';

  const linhas = [
    ['Nome', nome.trim()],
    ['Quando', quando],
    ['Pessoas', pessoas ? `${pessoas}${pessoas === 10 ? ' ou mais' : ''}` : ''],
    ['Telefone', telefone.trim()],
  ].filter(([, v]) => v) as [string, string][];

  const corpo = linhas.map(([r, v]) => `${r}: ${v}`).join('\n');
  const observacao = recado.trim();

  const textoWhatsApp =
    `*Reserva de mesa — Rancho Aroeira*\n\n${corpo}` + (observacao ? `\n\n${observacao}` : '');
  const textoEmail = corpo + (observacao ? `\n\n${observacao}` : '');

  const enviar = () => {
    if (!completo) return;
    window.open(linkWhatsApp(textoWhatsApp), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="rsv">
      <fieldset className="rsv__bloco">
        <legend className="rsv__legenda">
          Quando
          <span>a casa serve almoço de sexta a domingo</span>
        </legend>

        {servicos.length === 0 ? (
          
          
          <div className="rsv__espera" aria-hidden="true" />
        ) : (
          <div className="rsv__dias" role="radiogroup" aria-label="Dia da reserva">
            {servicos.map((s) => (
              <button
                key={s.iso}
                type="button"
                role="radio"
                aria-checked={dia === s.iso}
                className={`chip chip--dia${dia === s.iso ? ' is-on' : ''}`}
                onClick={() => setDiaTocado(s.iso)}
              >
                <b>{s.dia}</b>
                <small>{s.data}</small>
                {s.hoje && <span className="chip__hoje" title="É hoje" />}
              </button>
            ))}
          </div>
        )}

        <div className="rsv__horas" role="radiogroup" aria-label="Horário da reserva">
          {HORARIOS_RESERVA.map((h) => (
            <button
              key={h}
              type="button"
              role="radio"
              aria-checked={hora === h}
              className={`chip${hora === h ? ' is-on' : ''}`}
              onClick={() => setHora(h)}
            >
              {h}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="rsv__bloco">
        <legend className="rsv__legenda">
          Quantas pessoas
          <span>uma estimativa já serve</span>
        </legend>
        <div className="rsv__pessoas" role="radiogroup" aria-label="Número de pessoas">
          {PESSOAS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={pessoas === n}
              className={`chip${pessoas === n ? ' is-on' : ''}`}
              onClick={() => setPessoas(n)}
            >
              {n === 10 ? '10+' : n}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="rsv__bloco">
        <legend className="rsv__legenda">
          Quem reserva
          <span>o telefone é opcional</span>
        </legend>

        <div className="rsv__dupla">
          <div className="field field--trace">
            <label className="field__label" htmlFor="rsv-nome">Nome</label>
            <input
              id="rsv-nome"
              className="input"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Como podemos te chamar"
              autoComplete="name"
            />
          </div>

          <div className="field field--trace">
            <label className="field__label" htmlFor="rsv-tel">Telefone</label>
            <input
              id="rsv-tel"
              className="input"
              type="tel"
              inputMode="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(22) 90000-0000"
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="field field--trace rsv__recado">
          <label className="field__label" htmlFor="rsv-recado">Recado</label>
          <input
            id="rsv-recado"
            className="input"
            value={recado}
            maxLength={RECADO_MAX}
            onChange={(e) => setRecado(e.target.value)}
            placeholder="Cadeirinha de bebê, aniversário, mesa na sombra…"
          />
        </div>
      </fieldset>

      
      <div className={`rsv__resumo${completo ? ' is-pronto' : ''}`} role="status">
        {completo ? (
          <p>
            <b>{quando}</b> · {pessoas === 10 ? '10 ou mais' : pessoas}{' '}
            {pessoas === 1 ? 'pessoa' : 'pessoas'} · {nome.trim()}
          </p>
        ) : (
          <p>
            {!hora
              ? 'Escolha o horário.'
              : !pessoas
                ? 'Escolha quantas pessoas.'
                : 'Falta o seu nome.'}
          </p>
        )}
      </div>

      <button type="button" className="btn btn--pedra btn--block" onClick={enviar} disabled={!completo}>
        Pedir reserva pelo WhatsApp
      </button>

      <p className="t-helper rsv__nota">
        Abre o WhatsApp com o pedido pronto — você confere e envia.{' '}
        <b>A reserva só vale depois que a casa responder.</b>{' '}
        Prefere escrever?{' '}
        <a
          href={linkEmail(`Reserva — ${nome.trim() || 'Rancho Aroeira'}`, textoEmail)}
        >
          Mande por e-mail
        </a>
        .
      </p>
    </div>
  );
}
