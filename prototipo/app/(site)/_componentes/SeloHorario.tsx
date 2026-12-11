'use client';

import { useEffect, useState } from 'react';
import { statusDaCasa, type StatusCasa } from '@/lib/horario';


export default function SeloHorario() {
  const [status, setStatus] = useState<StatusCasa | null>(null);

  useEffect(() => {
    const medir = () => setStatus(statusDaCasa());
    medir();
    const id = setInterval(medir, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!status) {
    return (
      <span className="status">
        <span className="status__luz" />
        Sexta a domingo · 11h30 às 15h30
      </span>
    );
  }

  const classe =
    status.estado === 'aberto'
      ? 'status is-aberto'
      : status.estado === 'abre-hoje'
        ? 'status is-logo'
        : 'status';

  return (
    <span className={classe}>
      <span className="status__luz" />
      {status.texto}
    </span>
  );
}
