'use client';

import { useState } from 'react';



const MENSAGEM_MAX = 400;
const MENSAGEM_MIN = 5;

type Estado = 'parado' | 'enviando' | 'enviado' | 'erro';

export default function FormularioFeedback() {
  const [mensagem, setMensagem] = useState('');
  const [estado, setEstado] = useState<Estado>('parado');
  const [erro, setErro] = useState('');

  const texto = mensagem.trim();
  const podeEnviar = texto.length >= MENSAGEM_MIN && estado !== 'enviando';

  const enviar = async () => {
    if (!podeEnviar) return;
    setEstado('enviando');
    setErro('');

    try {
      const r = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mensagem: texto }),
      });
      const j = await r.json().catch(() => ({}));

      if (!r.ok) {
        setErro(j?.erro ?? 'Não foi possível enviar agora.');
        setEstado('erro');
        return;
      }

      setMensagem('');
      setEstado('enviado');
    } catch {
      setErro('Sem conexão. Tente de novo em instantes.');
      setEstado('erro');
    }
  };

  if (estado === 'enviado') {
    return (
      <div className="fb fb__pronto" role="status">
        <span className="fb__selo" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12.5 5 5L20 7" />
          </svg>
        </span>
        <p className="fb__prontoTitulo">Mensagem enviada</p>
        <p className="fb__prontoTexto">
          Obrigado pelo recado. Ele chegou sem o seu nome, como prometido.
        </p>
        <button type="button" className="fb__denovo" onClick={() => setEstado('parado')}>
          Escrever outro
        </button>
      </div>
    );
  }

  return (
    <div className="fb">
      <div className="field">
        <label className="field__label" htmlFor="fb-msg">Mensagem</label>
        <textarea
          id="fb-msg"
          className="textarea fb__campo"
          value={mensagem}
          maxLength={MENSAGEM_MAX}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Escreva sua mensagem"
        />
        <p className="field__helper fb__conta">{mensagem.length} / {MENSAGEM_MAX}</p>
      </div>

      {estado === 'erro' && <p className="fb__erro" role="alert">{erro}</p>}

      <button
        type="button"
        className="btn btn--pedra btn--block"
        onClick={enviar}
        disabled={!podeEnviar}
      >
        {estado === 'enviando' ? 'Enviando…' : 'Enviar mensagem'}
      </button>

      <p className="fb__aviso">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="10.5" width="16" height="10" rx="2" />
          <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
        </svg>
        Sigilo total. Não guardamos nada que identifique você.
      </p>
    </div>
  );
}
