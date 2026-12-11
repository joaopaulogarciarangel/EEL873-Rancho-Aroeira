'use client';

import { useMemo, useState } from 'react';
import { linkEmail, linkWhatsApp } from '@/lib/local';
import { DIAS_ABERTO, NOMES_DIA } from '@/lib/horario';



const OCASIOES = [
  'Aniversário',
  'Confraternização',
  'Almoço de família',
  'Empresa',
  'Outro',
] as const;

const MENSAGEM_MAX = 300;


function diaDaSemana(iso: string): number | null {
  const casou = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!casou) return null;
  const [, ano, mes, dia] = casou;
  const d = new Date(Number(ano), Number(mes) - 1, Number(dia));
  return Number.isNaN(d.getTime()) ? null : d.getDay();
}

function dataPorExtenso(iso: string): string {
  const dia = diaDaSemana(iso);
  if (dia === null) return '';
  const [ano, mes, d] = iso.split('-');
  return `${d}/${mes}/${ano} (${NOMES_DIA[dia]})`;
}

export default function FormularioEvento() {
  const [nome, setNome] = useState('');
  const [ocasiao, setOcasiao] = useState<string>(OCASIOES[0]);
  const [data, setData] = useState('');
  const [pessoas, setPessoas] = useState('');
  const [mensagem, setMensagem] = useState('');

  const diaEscolhido = data ? diaDaSemana(data) : null;
  const foraDoHorario =
    diaEscolhido !== null && !(DIAS_ABERTO as readonly number[]).includes(diaEscolhido);

  
  const completo = nome.trim().length > 1 && Number(pessoas) > 0;

  
  const comecou = Boolean(nome.trim() || pessoas || data || mensagem.trim());

  
  const linhas = useMemo(() => {
    if (!comecou) return [] as [string, string][];
    return [
      ['Nome', nome.trim()],
      ['Ocasião', ocasiao],
      ['Data', data ? dataPorExtenso(data) : 'a combinar'],
      ['Pessoas', pessoas ? `${pessoas}` : ''],
    ].filter(([, valor]) => valor) as [string, string][];
  }, [comecou, nome, ocasiao, data, pessoas]);

  const corpo = linhas.map(([rotulo, valor]) => `${rotulo}: ${valor}`).join('\n');
  const observacao = mensagem.trim();

  const assunto = `Orçamento de evento — ${nome.trim() || 'Rancho Aroeira'}`;

  
  
  const textoWhatsApp =
    `*Orçamento de evento — Rancho Aroeira*\n\n${corpo}` +
    (observacao ? `\n\n${observacao}` : '');
  const textoEmail = `${corpo}` + (observacao ? `\n\n${observacao}` : '');

  const enviarWhatsApp = () => {
    if (!completo) return;
    window.open(linkWhatsApp(textoWhatsApp), '_blank', 'noopener,noreferrer');
  };

  const enviarEmail = () => {
    if (!completo) return;
    
    
    window.location.href = linkEmail(assunto, textoEmail);
  };

  return (
    <div className="orc">
      <div className="orc__campos">
        <div className="field">
          <label className="field__label" htmlFor="evt-nome">Seu nome</label>
          <input
            id="evt-nome"
            className="input"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Como podemos te chamar"
            autoComplete="name"
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="evt-ocasiao">Ocasião</label>
          <select
            id="evt-ocasiao"
            className="select"
            value={ocasiao}
            onChange={(e) => setOcasiao(e.target.value)}
          >
            {OCASIOES.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="orc__dupla">
          <div className="field">
            <label className="field__label" htmlFor="evt-data">Data</label>
            <input
              id="evt-data"
              className="input"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
            />
            
            <p className={`field__helper${foraDoHorario ? ' is-aviso' : ''}`}>
              {foraDoHorario
                ? 'A casa abre sexta, sábado e domingo. Nesse dia, só com combinado.'
                : 'Ainda não sabe? Deixe em branco.'}
            </p>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="evt-pessoas">Pessoas</label>
            <input
              id="evt-pessoas"
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              max={200}
              value={pessoas}
              onChange={(e) => setPessoas(e.target.value)}
              placeholder="12"
            />
            <p className="field__helper">Uma estimativa já serve.</p>
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="evt-msg">Mensagem</label>
          <textarea
            id="evt-msg"
            className="textarea"
            value={mensagem}
            maxLength={MENSAGEM_MAX}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Cortes que a turma gosta, horário, se tem criança, o que mais ajudar"
          />
          <p className="field__helper">{mensagem.length} / {MENSAGEM_MAX}</p>
        </div>
      </div>

      <div className="orc__saida">
        <div className="comanda" aria-hidden="true">
          <span className="comanda__calor" />
          <div className="comanda__papel">
            <p className="comanda__casa">Rancho Aroeira</p>
            <p className="comanda__tipo">Orçamento de evento</p>
            <div className="comanda__risco" />

            {linhas.length === 0 ? (
              <p className="comanda__vazia">Preencha ao lado e o pedido aparece aqui.</p>
            ) : (
              <dl className="comanda__linhas">
                {linhas.map(([rotulo, valor]) => (
                  <div key={rotulo}>
                    <dt>{rotulo}</dt>
                    <dd>{valor}</dd>
                  </div>
                ))}
              </dl>
            )}

            {observacao && (
              <>
                <div className="comanda__risco" />
                <p className="comanda__obs">{observacao}</p>
              </>
            )}
          </div>
        </div>

        
        <p className="sr-only" role="status">
          {completo
            ? `Pedido pronto para enviar. ${corpo.replace(/\n/g, '. ')}`
            : 'Preencha seu nome e o número de pessoas para poder enviar.'}
        </p>

        <div className="orc__acoes">
          <button
            type="button"
            className="btn btn--pedra"
            onClick={enviarWhatsApp}
            disabled={!completo}
          >
            Enviar pelo WhatsApp
          </button>
          <button
            type="button"
            className="btn btn--ouro"
            onClick={enviarEmail}
            disabled={!completo}
          >
            Enviar por e-mail
          </button>
        </div>

        <p className="t-helper orc__nota">
          {completo
            ? 'Abre o WhatsApp ou seu app de e-mail com essa mensagem pronta. Você confere e envia.'
            : 'Falta o seu nome e quantas pessoas.'}
        </p>
      </div>
    </div>
  );
}
