import type { Metadata } from 'next';
import Navbar from '../_componentes/Navbar';
import Rodape from '../_componentes/Rodape';
import CabecaPagina from '../_componentes/CabecaPagina';
import MuralAroeira from '../_componentes/MuralAroeira';
import FormularioEvento from './_componentes/FormularioEvento';
import { LOCAL } from '@/lib/local';
import './eventos.css';

export const metadata: Metadata = {
  title: 'Eventos',
  description:
    'Aniversário, confraternização ou almoço de família no Rancho Aroeira, na BR 356 km 174. Peça um orçamento pelo WhatsApp ou por e-mail.',
  alternates: { canonical: '/eventos' },
};

export default function PaginaEventos() {
  return (
    <>
      <Navbar atual="/eventos" />

      <CabecaPagina etiqueta="Rancho Aroeira" titulo="Eventos" />

      
      <section className="canais" aria-labelledby="canais-titulo">
        <div className="canais__interna">
          <h2 className="canais__titulo" id="canais-titulo">Fale direto com a casa</h2>

          <div className="canais__grade">
            <a
              className="canal"
              href={`https://wa.me/${LOCAL.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="canal__icone" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20.5l1.8-5.2A8.4 8.4 0 1 1 21 11.5Z" />
                  <path d="M8.6 9.2c.3 2.6 2.4 4.7 5 5.1l1-1.3 1.9.9-.5 1.6c-2.8.5-6.9-2.3-8-5.9l1.5-.6.9 1.9-1.8-1.7Z" />
                </svg>
              </span>
              <span className="canal__texto">
                <span className="t-label">WhatsApp</span>
                <b>{LOCAL.telefone}</b>
                <small>Costuma responder mais rápido</small>
              </span>
            </a>

            <a className="canal" href={`mailto:${LOCAL.email}`}>
              <span className="canal__icone" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                  <path d="m3 7 8.1 5.4a1.6 1.6 0 0 0 1.8 0L21 7" />
                </svg>
              </span>
              <span className="canal__texto">
                <span className="t-label">E-mail</span>
                <b>{LOCAL.email}</b>
                <small>Para deixar tudo por escrito</small>
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="section--papel evt-sobre">
        <MuralAroeira lado="esq" />
        <MuralAroeira lado="dir" />

        <div className="section__content">
          <p className="section__subtitle" data-aos="fade-up">Grupos e comemorações</p>
          <div className="line-sep" data-aos="sep-down" />
          <h2 className="section__title title-w-border" data-aos="fade-up">
            O salão inteiro cabe numa conversa
          </h2>

          <div className="text-block" data-aos="fade-up" data-aos-delay="120">
            <p>
              O Rancho Aroeira é um quiosque de beira de estrada com{' '}
              <strong>12 mesas</strong>, aberto no almoço de sexta a domingo. Aniversário,
              confraternização ou almoço de família cabem no salão — o que muda tudo é
              avisar antes: é assim que a turma senta junta e a carne certa já está
              esperando na pedra.
            </p>
            <p>
              As peças principais vão inteiras à pedra e servem <strong>duas ou quatro
              pessoas</strong>; os pratos executivos são individuais. Para grupo, o cardápio
              se monta conversando — quantas pessoas, quais cortes, que horário. É
              exatamente isso que o formulário abaixo pergunta, e nada além.
            </p>
          </div>

          <div className="arrow-sep" data-aos="slide-down" aria-hidden="true">
            <svg width="22" height="34" viewBox="0 0 24 36" fill="none" stroke="currentColor"
              strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v29M5 25l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      <section className="evt-orcamento" id="orcamento">
        <div className="evt-orcamento__interna">
          <header className="evt-orcamento__topo">
            <span className="t-label">Sem compromisso</span>
            <h2>Peça um orçamento</h2>
            <p>
              Você preenche uma vez e escolhe por onde mandar. Não pedimos e-mail nem
              telefone: o canal que você escolher já leva seu contato junto.
            </p>
          </header>

          <FormularioEvento />
        </div>
      </section>

      <Rodape />
    </>
  );
}
