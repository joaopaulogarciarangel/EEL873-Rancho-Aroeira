'use client';

import { useState } from 'react';
import Link from 'next/link';
import { instalarApiSimulada } from '@/lib/api-simulada';
import { bancoDemo } from '@/lib/supabase';

// Instala o servidor simulado antes de qualquer tela pedir dados.
instalarApiSimulada();
// Protótipo: área financeira do painel já destrancada nesta aba (o PIN é 1234).
if (typeof window !== 'undefined') {
  try { if (!sessionStorage.getItem('gestor_pin_ok')) sessionStorage.setItem('gestor_pin_ok', '1'); } catch { /* */ }
}

const TELAS = [
  { href: '/sistema/', rotulo: 'Início do sistema (todas as telas)' },
  { href: '/', rotulo: 'Site público' },
  { href: '/cardapio/?mesa=7', rotulo: 'Cliente na mesa 7 (QR code)' },
  { href: '/garcom/', rotulo: 'App do garçom' },
  { href: '/cozinha/', rotulo: 'Monitor da cozinha' },
  { href: '/admin/dashboard/', rotulo: 'Painel do gestor (gerência)' },
];

/** Menu fixo do protótipo: atalhos para cada perfil e reinício dos dados de exemplo. */
export default function BarraPrototipo() {
  const [aberto, setAberto] = useState(false);

  const reiniciar = () => {
    bancoDemo.reiniciar();
    try { sessionStorage.clear(); } catch { /* */ }
    window.location.href = (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + '/';
  };

  return (
    <div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 9999, fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
      {aberto && (
        <div style={{ background: '#fff', color: '#2b1a10', border: '1px solid #d9c4a8', borderRadius: 12, padding: 14,
          marginBottom: 8, width: 270, boxShadow: '0 8px 24px rgba(0,0,0,.18)' }}>
          <strong style={{ display: 'block', marginBottom: 4 }}>Protótipo — EEL873 · Grupo F</strong>
          <p style={{ margin: '0 0 10px', fontSize: 12, lineHeight: 1.4, color: '#6b5444' }}>
            Esboço navegável do sistema. Dados fictícios, salvos só neste navegador.
            As telas internas já abrem logadas; depois de “Sair”, qualquer e-mail e senha entram. PIN da área financeira: 1234. Abra garçom e cozinha em abas
            diferentes para ver o pedido chegar.
          </p>
          {TELAS.map((t) => (
            <Link key={t.href} href={t.href} onClick={() => setAberto(false)}
              style={{ display: 'block', padding: '6px 0', color: '#8a3b12', textDecoration: 'none', fontWeight: 600 }}>
              → {t.rotulo}
            </Link>
          ))}
          <button onClick={reiniciar}
            style={{ marginTop: 8, width: '100%', padding: 8, borderRadius: 8, border: '1px solid #d9c4a8', background: '#faf3ea', cursor: 'pointer' }}>
            Reiniciar dados de exemplo
          </button>
        </div>
      )}
      <button onClick={() => setAberto((a) => !a)}
        style={{ background: '#8a3b12', color: '#fff', border: 0, borderRadius: 999, padding: '10px 16px',
          fontWeight: 700, boxShadow: '0 4px 14px rgba(0,0,0,.25)', cursor: 'pointer' }}>
        {aberto ? 'Fechar' : 'Protótipo ▸ telas'}
      </button>
    </div>
  );
}
