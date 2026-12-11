import type { Metadata } from 'next';
import Navbar from '../_componentes/Navbar';
import Rodape from '../_componentes/Rodape';
import CabecaPagina from '../_componentes/CabecaPagina';
import FormularioFeedback from './_componentes/FormularioFeedback';
import './feedbacks.css';

export const metadata: Metadata = {
  title: 'Feedbacks',
  description:
    'Mande seu recado para o Rancho Aroeira: elogio, reclamação ou sugestão. Sigilo total — não pedimos nome nem contato.',
  alternates: { canonical: '/feedbacks' },
};

export default function PaginaFeedbacks() {
  return (
    <>
      <Navbar atual="/feedbacks" />

      <CabecaPagina etiqueta="Rancho Aroeira" titulo="Feedbacks" />

      
      <section className="fb-secao">
        <div className="fb-secao__interna">
          <div className="papel papel--brasa fb-bilhete">
            <div className="fb-bilhete__corpo">
              <h2 className="fb-bilhete__titulo">A sua opinião conta muito aqui</h2>
              <p className="fb-bilhete__texto">
                Queremos ouvir quem senta na mesa, quem trabalha na casa e quem fornece
                para ela — o que agradou, o que incomodou e o que ainda pode melhorar.
                Escreva no campo abaixo. Seu recado é totalmente sigiloso.
              </p>

              <FormularioFeedback />
            </div>
          </div>
        </div>
      </section>

      <Rodape />
    </>
  );
}
