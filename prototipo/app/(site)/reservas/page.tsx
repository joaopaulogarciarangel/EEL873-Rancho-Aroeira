import type { Metadata } from 'next';
import Navbar from '../_componentes/Navbar';
import Rodape from '../_componentes/Rodape';
import CabecaPagina from '../_componentes/CabecaPagina';
import FormularioReserva from './_componentes/FormularioReserva';
import { LOCAL, MAPA, ENDERECO_LINHA_1, ENDERECO_LINHA_2 } from '@/lib/local';
import './reservas.css';

export const metadata: Metadata = {
  title: 'Reservas',
  description:
    'Guarde sua mesa no Rancho Aroeira, na BR 356 km 174. Almoço de sexta a domingo, das 11h30 às 15h30. Pedido de reserva pelo WhatsApp.',
  alternates: { canonical: '/reservas' },
};

export default function PaginaReservas() {
  return (
    <>
      <Navbar atual="/reservas" />

      <CabecaPagina etiqueta="Rancho Aroeira" titulo="Reservas" />

      
      <section className="rsv-topo">
        <div className="rsv-topo__grade">
          <aside className="ficha-casa">
            <p className="eyebrow">
              <span className="eyebrow__risco" aria-hidden="true" />
              Reservas
            </p>
            
            <h2 className="ficha-casa__titulo">Guardar sua mesa</h2>
            <p className="ficha-casa__texto">
              A casa serve almoço três dias por semana, e no domingo cheio a fila
              anda devagar. Avisar antes garante a mesa quando você chegar.
            </p>

            <dl className="ficha-casa__lista">
              <div>
                <dt>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20.5l1.8-5.2A8.4 8.4 0 1 1 21 11.5Z" />
                  </svg>
                  WhatsApp
                </dt>
                <dd>
                  <a href={`https://wa.me/${LOCAL.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    {LOCAL.telefone}
                  </a>
                </dd>
              </div>

              <div>
                <dt>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                    <path d="m3 7 8.1 5.4a1.6 1.6 0 0 0 1.8 0L21 7" />
                  </svg>
                  E-mail
                </dt>
                <dd><a href={`mailto:${LOCAL.email}`}>{LOCAL.email}</a></dd>
              </div>

              <div>
                <dt>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Onde fica
                </dt>
                <dd>
                  <a href={MAPA.rota} target="_blank" rel="noopener noreferrer">
                    {ENDERECO_LINHA_1}
                  </a>
                  <small>{ENDERECO_LINHA_2}</small>
                </dd>
              </div>

              <div>
                <dt>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  Quando abre
                </dt>
                <dd>
                  Sexta, sábado e domingo
                  <small>11h30 às 15h30 · só almoço</small>
                </dd>
              </div>
            </dl>
          </aside>

          <div className="rsv-form">
            <h2 className="rsv-form__titulo">Peça sua reserva</h2>
            <FormularioReserva />
          </div>
        </div>
      </section>

      <Rodape />
    </>
  );
}
