'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { formatarBRL, type ItemBruto, type ItemPedido } from '@/lib/pedido';




const MAX_GRAVACAO_MS = 45_000;


const BITRATE = 24_000;


const AUDIO_MIN_BYTES = 1200;


const MEDIANA_DE_FALA = 0.01;
const JANELA_DE_FALA = 0.04;
const FRACAO_DE_FALA = 0.1;


function houveFala(janelas: number[]): boolean {
  if (janelas.length === 0) return true; 
  const ordenadas = [...janelas].sort((a, b) => a - b);
  const mediana = ordenadas[Math.floor((ordenadas.length - 1) * 0.5)];
  const altas = janelas.filter((r) => r >= JANELA_DE_FALA).length;
  return mediana >= MEDIANA_DE_FALA || altas / janelas.length >= FRACAO_DE_FALA;
}


const ARRASTO_PARA_TRAVAR = 56;


const TOQUE_CURTO_MS = 350;


function mimeSuportado(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidatos = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidatos.find((t) => MediaRecorder.isTypeSupported?.(t)) ?? null;
}


function duracao(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}


function blobParaBase64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const leitor = new FileReader();
    leitor.onloadend = () => {
      const r = typeof leitor.result === 'string' ? leitor.result : '';
      resolve(r.slice(r.indexOf(',') + 1));
    };
    leitor.onerror = () => resolve('');
    leitor.readAsDataURL(blob);
  });
}


export interface ItemDeVozCliente {
  uid: string;
  bruto: ItemBruto;
  exibicao: Omit<ItemPedido, 'uid' | 'quantidade'>;
  faltando: string[];
  trecho: string;
}

interface Turno {
  papel: 'cliente' | 'assistente';
  texto: string;
  
  viaAudio?: boolean;
}

interface Props {
  carrinho: Array<{
    uid: string; nome: string; observacao: string; quantidade: number; idProduto: string;
    preco: number;
  }>;
  aoInterpretar: (leitura: {
    adicionar: ItemDeVozCliente[];
    remover: string[];
    ajustar: Array<{
      uid: string;
      ponto?: string;
      quantidade?: number;
      acomps?: Record<string, number>;
    }>;
    
    idFala?: string;
  }) => void;
  aoFechar: () => void;
  
  aoVerComanda: () => void;
}

export default function PainelVoz({ carrinho, aoInterpretar, aoFechar, aoVerComanda }: Props) {
  const [ouvindo, setOuvindo] = useState(false);
  const [pensando, setPensando] = useState(false);
  const [conversa, setConversa] = useState<Turno[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  
  const [uidsDaVoz, setUidsDaVoz] = useState<string[]>([]);
  
  const [digitado, setDigitado] = useState('');


  
  const [travado, setTravado] = useState(false);

  
  const [audioPronto, setAudioPronto] = useState<
    { base64: string; mime: string; segundos: number; url: string } | null
  >(null);

  
  const [tocando, setTocando] = useState(false);
  const [posicao, setPosicao] = useState(0);
  const tocador = useRef<HTMLAudioElement | null>(null);

  const totalComanda = carrinho.reduce((t, i) => t + i.preco * i.quantidade, 0);

  
  const gravador = useRef<{
    encerrar: (comoTerminar: 'enviar' | 'guardar' | 'descartar') => void;
  } | null>(null);

  
  const inicioDoArrasto = useRef(0);
  
  const pressionadoEm = useRef(0);
  const fimDaLista = useRef<HTMLDivElement | null>(null);

  
  
  const carrinhoRef = useRef(carrinho);
  carrinhoRef.current = carrinho;
  const conversaRef = useRef(conversa);
  conversaRef.current = conversa;

  useEffect(() => {
    fimDaLista.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [conversa, pensando]);

  
  const enviar = useCallback(
    async (entrada: { texto?: string; audio?: string; mime?: string }) => {
      const limpo = (entrada.texto ?? '').trim();
      const temAudio = Boolean(entrada.audio);
      if (!limpo && !temAudio) return;

      if (limpo) setConversa((prev) => [...prev, { papel: 'cliente', texto: limpo }]);
      setPensando(true);
      setAviso(null);

      try {
        const resposta = await fetch('/api/mesa/voz', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            ...(limpo ? { texto: limpo } : { audio: entrada.audio, mime: entrada.mime }),
            historico: conversaRef.current,
            carrinho: carrinhoRef.current,
          }),
        });
        const corpo = await resposta.json();

        if (!resposta.ok) {
          setAviso(corpo?.erro ?? 'Não deu para anotar. Tente pelo cardápio.');
          return;
        }

        
        
        if (temAudio) {
          setConversa((prev) => [
            ...prev,
            { papel: 'cliente', texto: String(corpo.transcricao ?? ''), viaAudio: true },
          ]);
        }

        const adicionados: ItemDeVozCliente[] = corpo.adicionar ?? [];

        aoInterpretar({
          adicionar: adicionados,
          remover: corpo.remover ?? [],
          ajustar: corpo.ajustar ?? [],
          idFala: corpo.idFala,
        });

        if (adicionados.length) {
          setUidsDaVoz((prev) => [...prev, ...adicionados.map((i) => i.uid)]);
        }

        

        
        setConversa((prev) => [
          ...prev,
          { papel: 'assistente', texto: String(corpo.resposta ?? 'Anotado.') },
        ]);
      } catch {
        setAviso('Sem conexão. Use o cardápio ou chame o garçom.');
      } finally {
        setPensando(false);
      }
    },
    [aoInterpretar],
  );

  
  const ouvir = useCallback(async () => {
    if (ouvindo || pensando) return;

    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setAviso('Seu navegador não grava áudio. Escreva o pedido.');
      return;
    }

    let stream: MediaStream;
    try {
      
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setAviso('Libere o microfone nas permissões do navegador.');
      return;
    }

    const mime = mimeSuportado();
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(
        stream,
        mime ? { mimeType: mime, audioBitsPerSecond: BITRATE } : undefined,
      );
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      setAviso('Não consegui gravar neste aparelho. Escreva o pedido.');
      return;
    }

    
    const janelasDeNivel: number[] = [];
    let contexto: AudioContext | null = null;
    let medidor: number | undefined;
    try {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        contexto = new Ctx();
        const analisador = contexto.createAnalyser();
        analisador.fftSize = 2048;
        contexto.createMediaStreamSource(stream).connect(analisador);
        const amostras = new Float32Array(analisador.fftSize);
        
        
        medidor = window.setInterval(() => {
          analisador.getFloatTimeDomainData(amostras);
          let soma = 0;
          for (const v of amostras) soma += v * v;
          janelasDeNivel.push(Math.sqrt(soma / amostras.length));
        }, 60);
      }
    } catch {
    }

    const pedacos: BlobPart[] = [];
    
    let intencao: 'enviar' | 'guardar' | 'descartar' = 'enviar';

    
    
    const limite = window.setTimeout(() => {
      if (rec.state !== 'inactive') rec.stop();
    }, MAX_GRAVACAO_MS);

    
    const soltarMicrofone = () => {
      window.clearTimeout(limite);
      window.clearInterval(medidor);
      contexto?.close().catch(() => {});
      contexto = null;
      stream.getTracks().forEach((t) => t.stop());
      gravador.current = null;
      setOuvindo(false);
      
      setTravado(false);
    };

    rec.ondataavailable = (e) => {
      if (e.data.size) pedacos.push(e.data);
    };

    rec.onstop = async () => {
      const comFala = houveFala(janelasDeNivel);
      soltarMicrofone();
      if (intencao === 'descartar') return;

      
      
      if (!comFala) {
        setAviso('Não ouvi sua voz. Chegue mais perto e fale de novo.');
        return;
      }

      const tipo = (rec.mimeType || mime || 'audio/webm').split(';')[0];
      const blob = new Blob(pedacos, { type: tipo });

      
      
      if (blob.size < AUDIO_MIN_BYTES) {
        setAviso('Não ouvi nada. Toque e fale de novo.');
        return;
      }

      const base64 = await blobParaBase64(blob);
      if (!base64) {
        setAviso('Não consegui preparar o áudio. Tente de novo.');
        return;
      }

      
      
      if (intencao === 'guardar') {
        
        
        const segundos = Math.max(1, Math.round((Date.now() - comecouEm) / 1000));
        
        
        setAudioPronto({ base64, mime: tipo, segundos, url: URL.createObjectURL(blob) });
      } else enviar({ audio: base64, mime: tipo });
    };

    rec.onerror = () => {
      soltarMicrofone();
      setAviso('O microfone falhou. Escreva o pedido.');
    };

    gravador.current = {
      encerrar: (comoTerminar) => {
        intencao = comoTerminar;
        if (rec.state !== 'inactive') rec.stop();
        else soltarMicrofone();
      },
    };

    setAviso(null);
    setTravado(false);
    setOuvindo(true);
    const comecouEm = Date.now();
    rec.start();
  }, [enviar, ouvindo, pensando]);

  
  const parar = useCallback(() => {
    gravador.current?.encerrar('enviar');
  }, []);

  
  const pararEGuardar = useCallback(() => {
    gravador.current?.encerrar('guardar');
  }, []);

  
  const limparPronto = useCallback(() => {
    tocador.current?.pause();
    tocador.current = null;
    setTocando(false);
    setPosicao(0);
    setAudioPronto((atual) => {
      if (atual) URL.revokeObjectURL(atual.url);
      return null;
    });
  }, []);

  
  const descartar = useCallback(() => {
    gravador.current?.encerrar('descartar');
    limparPronto();
  }, [limparPronto]);

  
  const alternarPrevia = useCallback(() => {
    if (!audioPronto) return;

    if (tocador.current && !tocador.current.paused) {
      tocador.current.pause();
      setTocando(false);
      return;
    }

    const som = tocador.current ?? new Audio(audioPronto.url);
    tocador.current = som;
    som.ontimeupdate = () => setPosicao(som.currentTime);
    som.onended = () => {
      setTocando(false);
      setPosicao(0);
      som.currentTime = 0;
    };
    som.play().then(() => setTocando(true)).catch(() => setTocando(false));
  }, [audioPronto]);

  
  const aoFecharRef = useRef(aoFechar);
  aoFecharRef.current = aoFechar;

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFecharRef.current();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', aoTeclar);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', aoTeclar);
      
      gravador.current?.encerrar('descartar');
    };
  }, []);

  return (
    <div className="voz" role="dialog" aria-modal="true" aria-label="Pedir por voz">
      <div className="voz__scrim" onClick={aoFechar} />

      <aside className="voz__painel">
        
        <section className="voz__falar">
          <header className="voz__topo">
            <div>
              <span className="t-label">Pedido por voz</span>
              <h3>Fale seu pedido</h3>
            </div>
            <button className="voz__x" onClick={aoFechar} aria-label="Fechar">✕</button>
          </header>

          <div className="voz__corpo">
            {conversa.length === 0 && !ouvindo && (
              <div className="voz__vazio">
                <p>
                  Fale no microfone ou escreva aqui embaixo — tudo de uma vez ou aos poucos.
                </p>
                <p className="voz__exemplo">
                  “Uma picanha para dois ao ponto com farofa e duas cocas.”
                </p>
              </div>
            )}

            <ul className="voz__conversa">
              {conversa.map((t, i) => (
                <li key={i} className={`voz__balao voz__balao--${t.papel}`}>
                  {t.texto}
                </li>
              ))}
              
              {ouvindo && (
                <li className="voz__balao voz__balao--cliente voz__balao--gravando">
                  <span className="voz__onda" aria-hidden="true">
                    <i /><i /><i /><i />
                  </span>
                  Gravando…
                </li>
              )}
              {pensando && (
                <li className="voz__balao voz__balao--assistente voz__balao--pensando">
                  <span /><span /><span />
                </li>
              )}
            </ul>
            <div ref={fimDaLista} />
          </div>

          {aviso && <p className="voz__aviso" role="status">{aviso}</p>}

          <footer className="voz__pe">
            
            {audioPronto && (
              <div className="voz__previa" aria-label="Áudio gravado, aguardando envio">
                <button
                  className="voz__previa-icone"
                  onClick={limparPronto}
                  aria-label="Descartar áudio"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
                  </svg>
                </button>

                <button
                  className="voz__previa-icone"
                  onClick={alternarPrevia}
                  aria-label={tocando ? 'Pausar' : 'Ouvir o que gravei'}
                >
                  {tocando ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5l12 7-12 7z" />
                    </svg>
                  )}
                </button>

                
                <div className="voz__previa-linha">
                  <span
                    className="voz__previa-bolinha"
                    style={{
                      left: `${Math.min(100, (posicao / Math.max(audioPronto.segundos, 1)) * 100)}%`,
                    }}
                  />
                </div>

                <span className="voz__previa-tempo">
                  {duracao(tocando || posicao > 0 ? Math.round(posicao) : audioPronto.segundos)}
                </span>

                <button
                  className="voz__previa-icone"
                  onClick={() => {
                    limparPronto();
                    ouvir();
                  }}
                  aria-label="Gravar de novo"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
                  </svg>
                </button>

                <button
                  className="voz__previa-enviar"
                  onClick={() => {
                    const a = audioPronto;
                    limparPronto();
                    enviar({ audio: a.base64, mime: a.mime });
                  }}
                  aria-label="Enviar áudio"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3 20l18-8L3 4l4 8-4 8z" />
                  </svg>
                </button>
              </div>
            )}

            
            {ouvindo && travado && (
              <div className="voz__decidir">
                <button className="voz__enviar" onClick={pararEGuardar}>
                  Parar
                </button>
                <button className="voz__descartar" onClick={descartar}>
                  Cancelar
                </button>
              </div>
            )}

            
            {ouvindo && !travado && (
              <p className="voz__dica" aria-live="polite">
                Solte para enviar · arraste para cima para travar
              </p>
            )}

            
            <form
              className="voz__barra"
              onSubmit={(e) => {
                e.preventDefault();
                const texto = digitado.trim();
                if (!texto || pensando) return;
                setDigitado('');
                enviar({ texto });
              }}
            >
              <input
                className="voz__campo"
                value={digitado}
                onChange={(e) => setDigitado(e.target.value)}
                placeholder={ouvindo ? 'Ouvindo você…' : 'Escreva seu pedido'}
                disabled={ouvindo || pensando}
                aria-label="Escreva seu pedido"
                enterKeyHint="send"
                autoComplete="off"
              />

              {digitado.trim() ? (
                <button
                  type="submit"
                  className="voz__acao voz__acao--enviar"
                  disabled={pensando}
                  aria-label="Enviar"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 12h15M13 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  className={`voz__acao voz__acao--mic${ouvindo ? ' is-ouvindo' : ''}${
                    travado ? ' is-travado' : ''
                  }`}
                  disabled={pensando || Boolean(audioPronto)}
                  aria-label={
                    ouvindo ? 'Gravando — solte para enviar, arraste para cima para travar' : 'Falar'
                  }
                  
                  onPointerDown={(e) => {
                    if (pensando || ouvindo || audioPronto) return;
                    
                    
                    
                    
                    try {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                    } catch {
                    }
                    inicioDoArrasto.current = e.clientY;
                    pressionadoEm.current = Date.now();
                    ouvir();
                  }}
                  onPointerMove={(e) => {
                    if (!ouvindo || travado) return;
                    if (inicioDoArrasto.current - e.clientY > ARRASTO_PARA_TRAVAR) setTravado(true);
                  }}
                  onPointerUp={() => {
                    if (!ouvindo || travado) return;
                    
                    if (Date.now() - pressionadoEm.current < TOQUE_CURTO_MS) setTravado(true);
                    else parar();
                  }}
                  onPointerCancel={() => {
                    if (ouvindo && !travado) descartar();
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
                  </svg>
                </button>
              )}
            </form>

            
            {(ouvindo || pensando) && (
              <p className="t-helper">
                {ouvindo ? 'Ouvindo… toque no microfone para parar' : 'Anotando…'}
              </p>
            )}
          </footer>
        </section>

        <section className="voz__comanda" aria-label="Prévia da comanda">
          <header className="voz__comanda-topo">
            <span className="t-label">Sua comanda</span>
            <div className="voz__comanda-acao">
              <b>{formatarBRL(totalComanda)}</b>
              {carrinho.length > 0 && (
                <button className="voz__ir-comanda" onClick={aoVerComanda}>
                  Enviar pra cozinha
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              )}
            </div>
          </header>

          {carrinho.length === 0 ? (
            <p className="voz__comanda-vazia">
              Nada anotado ainda. O que você falar aparece aqui.
            </p>
          ) : (
            <ul className="voz__comanda-lista">
              {carrinho.map((i) => (
                <li
                  key={i.uid}
                  className={`voz__linha${uidsDaVoz.includes(i.uid) ? ' voz__linha--nova' : ''}`}
                >
                  <span className="voz__linha-qtd">{i.quantidade}×</span>
                  <span className="voz__linha-nome">
                    {i.nome}
                    {i.observacao && <em>{i.observacao}</em>}
                  </span>
                  <span className="voz__linha-preco">{formatarBRL(i.preco * i.quantidade)}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="voz__nota">
            Nada é enviado para a cozinha sem o seu toque, no botão da comanda.
          </p>
        </section>
      </aside>
    </div>
  );
}


export function vozDisponivel() {
  return (
    typeof MediaRecorder !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}
