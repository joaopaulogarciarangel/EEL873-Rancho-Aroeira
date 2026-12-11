import type { Metadata } from 'next';
import Link from 'next/link';
import { ChefHat, LayoutDashboard, QrCode, Smartphone, Store } from 'lucide-react';

export const metadata: Metadata = { title: 'Sistema — telas do protótipo' };

/** Página de entrada do protótipo: um cartão para cada perfil do sistema. */
const TELAS = [
  { href: '/garcom/', icone: Smartphone, titulo: 'App do garçom', perfil: 'Garçom',
    texto: 'Mesas do salão, lançamento de pedidos com ponto e acompanhamentos, correção da comanda e fechamento da conta.' },
  { href: '/cozinha/', icone: ChefHat, titulo: 'Monitor da cozinha', perfil: 'Cozinheiro',
    texto: 'Pedidos em tempo real por ordem de chegada, só com os itens da cozinha, tempo de espera e "marcar como pronto".' },
  { href: '/admin/dashboard/', icone: LayoutDashboard, titulo: 'Painel do gestor', perfil: 'Proprietário (gerência)',
    texto: 'Indicadores, operação ao vivo, caixa, histórico de vendas, estoque, financeiro (DRE, caixa e balanço) e recados.' },
  { href: '/cardapio/?mesa=7', icone: QrCode, titulo: 'Cardápio da mesa (QR code)', perfil: 'Cliente do salão',
    texto: 'O cliente da mesa 7 vê o cardápio, monta e envia o pedido e acompanha a comanda pelo celular.' },
  { href: '/', icone: Store, titulo: 'Site público', perfil: 'Visitante do site',
    texto: 'Página inicial, cardápio, a história do rancho, eventos, reservas e recados anônimos.' },
];

export default function PaginaSistema() {
  return (
    <main className="min-h-screen bg-gray-950 text-white px-5 py-12">
      <div className="max-w-5xl mx-auto">
        <p className="text-orange-500 font-bold text-xs tracking-[0.2em] uppercase">Protótipo · EEL873 · Grupo F</p>
        <h1 className="text-3xl md:text-4xl font-black mt-2">Sistema de Gestão do Rancho Aroeira</h1>
        <p className="text-gray-400 mt-3 max-w-2xl">
          Esboço navegável das telas de cada perfil. Não há servidor: os dados são fictícios e ficam só neste
          navegador. Abra o app do garçom e o monitor da cozinha em abas diferentes para ver um pedido chegar à
          cozinha na hora.
        </p>
        <div className="grid gap-4 mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {TELAS.map(({ href, icone: Icone, titulo, perfil, texto }) => (
            <Link key={href} href={href}
              className="group rounded-2xl border border-gray-800 bg-gray-900 p-6 hover:border-orange-600 transition-colors">
              <div className="w-11 h-11 rounded-xl bg-orange-600/15 text-orange-500 grid place-items-center">
                <Icone size={22} />
              </div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-4">{perfil}</p>
              <h2 className="text-lg font-black mt-1 group-hover:text-orange-400">{titulo}</h2>
              <p className="text-sm text-gray-400 mt-2 leading-relaxed">{texto}</p>
            </Link>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-10">
          As telas internas já abrem logadas. Depois de “Sair”, qualquer e-mail e senha entram. PIN da área financeira: 1234.
        </p>
      </div>
    </main>
  );
}
