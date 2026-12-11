'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import CabecaPagina from '../../_componentes/CabecaPagina';
import CardapioCliente from './CardapioCliente';
import EscanearQR from './EscanearQR';
import { entrarNaMesa, mesaDoCliente } from '@/lib/api-simulada';
import { NUMEROS_DAS_MESAS } from '@/lib/mesas';

/**
 * Protótipo: a mesa vem de `?mesa=N` (o que o QR code da mesa abriria) e fica
 * guardada na aba. Na versão final, a mesa é validada no servidor por um
 * token assinado no QR code.
 */
export default function ModoDaMesa() {
  const params = useSearchParams();
  const [mesa, setMesa] = useState<number | null>(null);

  useEffect(() => {
    const n = Number(params.get('mesa'));
    if (NUMEROS_DAS_MESAS.includes(n)) entrarNaMesa(n);
    setMesa(mesaDoCliente());
  }, [params]);

  return (
    <>
      <CabecaPagina etiqueta="Rancho Aroeira" titulo="Cardápio">
        <p>
          A carne principal vem selada na pedra e serve duas ou quatro pessoas.
          Os executivos são individuais, servidos no almoço.
        </p>
        {mesa ? (
          <p className="aviso aviso--mesa">
            <span className="aviso__luz" />
            Você está na <b>mesa {mesa}</b> — pode pedir por aqui.
          </p>
        ) : (
          <EscanearQR>Para pedir pelo celular, escaneie o QR code da sua mesa.</EscanearQR>
        )}
      </CabecaPagina>
      <CardapioCliente key={mesa ?? 0} podePedir={mesa !== null} mesa={mesa ?? undefined} podeVoz={false} />
    </>
  );
}
