'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { SECOES, INSTAGRAM, WHATSAPP } from './navegacao';

export default function Navbar({ atual = '/' }: { atual?: string }) {
  const [grudado, setGrudado] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    const aoRolar = () => setGrudado(window.scrollY > 40);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuAberto ? 'hidden' : '';
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAberto(false);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', aoTeclar);
    };
  }, [menuAberto]);

  return (
    <>
      <nav className={`navbar${grudado ? ' is-stuck' : ''}`}>
        <Link href="/" className="navbar__brand">
          <Image
            className="navbar__mark"
            src="/marca/logo.jpg"
            alt="Emblema do Rancho Aroeira"
            width={150}
            height={150}
            priority
          />
          Rancho Aroeira
        </Link>

        <ul className="navbar__links">
          {SECOES.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="navbar__link"
                aria-current={s.href === atual ? 'page' : undefined}
              >
                {s.rotulo}
              </Link>
            </li>
          ))}
        </ul>

        <div className="navbar__acoes">
          <div className="navbar__social">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram do Rancho Aroeira">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp do Rancho Aroeira">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20.5l1.8-5.2A8.4 8.4 0 1 1 21 11.5Z" />
                <path d="M8.6 9.2c.3 2.6 2.4 4.7 5 5.1l1-1.3 1.9.9-.5 1.6c-2.8.5-6.9-2.3-8-5.9l1.5-.6.9 1.9-1.8-1.7Z" />
              </svg>
            </a>
          </div>

          <button
            className="navbar__toggle"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.7" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </nav>

      {menuAberto && (
        <div className="menuMobile" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="menuMobile__x" onClick={() => setMenuAberto(false)} aria-label="Fechar menu">
            ✕
          </button>
          {SECOES.map((s) => (
            <Link key={s.href} href={s.href} onClick={() => setMenuAberto(false)}>
              {s.rotulo}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
