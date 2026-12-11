import type { Metadata } from 'next';
import { Suspense } from 'react';
import Navbar from '../_componentes/Navbar';
import Rodape from '../_componentes/Rodape';
import CabecaPagina from '../_componentes/CabecaPagina';
import ModoDaMesa from './_componentes/ModoDaMesa';
import './cardapio.css';

export const metadata: Metadata = {
  title: 'Cardápio',
  description:
    'Carnes na pedra, pratos executivos, entradas, bebidas e sobremesas do Rancho Aroeira, na BR 356 km 174.',
};

export default function PaginaCardapio() {
  return (
    <>
      <Navbar atual="/cardapio" />
      <Suspense fallback={<CabecaPagina etiqueta="Rancho Aroeira" titulo="Cardápio"><p>Carregando…</p></CabecaPagina>}>
        <ModoDaMesa />
      </Suspense>
      <Rodape />
    </>
  );
}
