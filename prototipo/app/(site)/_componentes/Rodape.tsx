import Image from 'next/image';
import Link from 'next/link';
import { SECOES, INSTAGRAM, WHATSAPP, AUTOR } from './navegacao';
import { LOCAL, MAPA, ENDERECO_LINHA_1, ENDERECO_LINHA_2 } from '@/lib/local';


const CORTE = Math.ceil(SECOES.length / 2);
const COLUNA_1 = SECOES.slice(0, CORTE);
const COLUNA_2 = SECOES.slice(CORTE);

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape__grid">
        <div className="rodape__marca">
          <Image
            src="/marca/logo.jpg"
            alt="Emblema do Rancho Aroeira"
            width={150}
            height={150}
            className="rodape__logo"
          />
          <p className="rodape__nome">Rancho Aroeira</p>
          <p className="rodape__tipo">Quiosque do churrasco</p>
        </div>

        <nav className="rodape__links" aria-label="Seções do site">
          <ul>
            {COLUNA_1.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>{s.rotulo}</Link>
              </li>
            ))}
          </ul>
          <ul>
            {COLUNA_2.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>{s.rotulo}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rodape__contato">
          <a className="rodape__endereco" href={MAPA.rota} target="_blank" rel="noopener noreferrer">
            {ENDERECO_LINHA_1}
            <span>{ENDERECO_LINHA_2}</span>
          </a>
          <a className="rodape__tel" href={`tel:${LOCAL.telefoneE164}`}>
            {LOCAL.telefone}
          </a>
          <p className="rodape__horario">Sexta a domingo · 11h30 às 15h30</p>

          <div className="rodape__social">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram do Rancho Aroeira">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp do Rancho Aroeira">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20.5l1.8-5.2A8.4 8.4 0 1 1 21 11.5Z" />
                <path d="M8.6 9.2c.3 2.6 2.4 4.7 5 5.1l1-1.3 1.9.9-.5 1.6c-2.8.5-6.9-2.3-8-5.9l1.5-.6.9 1.9-1.8-1.7Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="rodape__legal">
        <p>Rancho Aroeira Restaurante</p>
        <p className="rodape__autor">
          <span>Site por</span>
          <a href={AUTOR.linkedin} target="_blank" rel="noopener noreferrer">
            {AUTOR.nome}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="2.5" width="19" height="19" rx="3" />
              <path d="M7 10.5V17M7 7.2v.02M11.5 17v-3.6a2.4 2.4 0 0 1 4.8 0V17" />
            </svg>
            <span className="sr-only">— perfil no LinkedIn</span>
          </a>
        </p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
