'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { caminhoDaMesa } from '@/lib/qr-mesa';




const LADO_MAX = 640;


const MS_ATE_DICA = 12_000;

type Props = {
  
  children: React.ReactNode;
};

export default function EscanearQR({ children }: Props) {
  const [aberto, setAberto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [dica, setDica] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const quadroRef = useRef<number | null>(null);
  const achouRef = useRef(false);

  
  const encerrar = useCallback(() => {
    if (quadroRef.current !== null) {
      cancelAnimationFrame(quadroRef.current);
      quadroRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const fechar = useCallback(() => {
    encerrar();
    setAberto(false);
    setDica(false);
  }, [encerrar]);

  
  const lerQuadros = useCallback(
    (decodificar: typeof import('jsqr').default) => {
      const video = videoRef.current;
      if (!video) return;

      const tela = document.createElement('canvas');
      const ctx = tela.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        setAviso('Não consegui ler a imagem da câmera neste aparelho.');
        return;
      }

      const passo = () => {
        quadroRef.current = requestAnimationFrame(passo);

        if (achouRef.current || video.readyState < video.HAVE_CURRENT_DATA) return;

        const escala = Math.min(1, LADO_MAX / Math.max(video.videoWidth, video.videoHeight));
        tela.width = Math.round(video.videoWidth * escala);
        tela.height = Math.round(video.videoHeight * escala);
        if (!tela.width || !tela.height) return;

        ctx.drawImage(video, 0, 0, tela.width, tela.height);
        const quadro = ctx.getImageData(0, 0, tela.width, tela.height);

        
        const achado = decodificar(quadro.data, quadro.width, quadro.height, {
          inversionAttempts: 'dontInvert',
        });
        if (!achado?.data) return;

        const caminho = caminhoDaMesa(achado.data, window.location.origin);
        if (!caminho) {
          
          setDica(true);
          setAviso('Esse QR code não é o da mesa. Aponte para o adesivo da mesa.');
          return;
        }

        achouRef.current = true;
        encerrar();
        
        window.location.assign(caminho);
      };

      quadroRef.current = requestAnimationFrame(passo);
    },
    [encerrar],
  );

  
  const abrir = useCallback(async () => {
    if (aberto) return;
    setAviso(null);
    setDica(false);
    achouRef.current = false;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setAviso('Seu navegador não abre a câmera. Peça ajuda ao garçom.');
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
    } catch {
      
      setAviso('Libere a câmera nas permissões do navegador.');
      return;
    }

    streamRef.current = stream;
    setAberto(true);

    let decodificar: typeof import('jsqr').default;
    try {
      
      decodificar = (await import('jsqr')).default;
    } catch {
      encerrar();
      setAberto(false);
      setAviso('Não consegui carregar o leitor. Tente de novo.');
      return;
    }

    const video = videoRef.current;
    if (!video) {
      encerrar();
      setAberto(false);
      return;
    }

    video.srcObject = stream;
    try {
      await video.play();
    } catch {
      encerrar();
      setAberto(false);
      setAviso('Não consegui mostrar a câmera. Tente de novo.');
      return;
    }

    lerQuadros(decodificar);
  }, [aberto, encerrar, lerQuadros]);

  
  const encerrarRef = useRef(encerrar);
  encerrarRef.current = encerrar;
  useEffect(() => () => encerrarRef.current(), []);

  
  useEffect(() => {
    if (!aberto) return;
    const id = setTimeout(() => setDica(true), MS_ATE_DICA);
    return () => clearTimeout(id);
  }, [aberto]);

  
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto, fechar]);

  return (
    <>
      <button type="button" className="aviso aviso--acao" onClick={abrir}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM20 20h1M17 20v1" />
        </svg>
        {children}
        <span className="aviso__toque">Toque para escanear</span>
      </button>

      {aviso && !aberto && (
        <p className="aviso aviso--erro" role="status">
          {aviso}
        </p>
      )}

      {aberto && (
        <div className="leitor" role="dialog" aria-modal="true" aria-label="Escanear QR code da mesa">
          <video ref={videoRef} className="leitor__video" playsInline muted autoPlay />

          <div className="leitor__mira" aria-hidden="true">
            <span /><span /><span /><span />
          </div>

          <p className="leitor__texto">
            {aviso ?? (dica
              ? 'Aproxime o celular do adesivo e procure mais luz.'
              : 'Aponte para o QR code da mesa.')}
          </p>

          <button type="button" className="leitor__fechar" onClick={fechar}>
            Fechar
          </button>
        </div>
      )}
    </>
  );
}
