/**
 * Servidor SIMULADO do protótipo: responde no próprio navegador às chamadas
 * `fetch('/api/...')` que as telas fazem. Na versão final, estas rotas ficam
 * no servidor da aplicação.
 */
import { bancoDemo } from './supabase';
import { PedidoInvalido, reconstruirPedido } from './pedido-servidor';
import type { ItemPedido } from './pedido';

const CHAVE_MESA = 'prototipo-rancho:mesa';

export function mesaDoCliente(): number | null {
  try {
    const n = Number(sessionStorage.getItem(CHAVE_MESA));
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch { return null; }
}
export function entrarNaMesa(mesa: number) {
  try { sessionStorage.setItem(CHAVE_MESA, String(mesa)); } catch { /* */ }
}

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json' } });

async function responder(caminho: string, metodo: string, corpo: any): Promise<Response> {
  const mesa = mesaDoCliente();

  if (caminho === '/api/mesa/comanda') {
    if (!mesa) return json({ aberta: false, itens: [], mesa: null });
    const itens = bancoDemo.ler('pedidos')
      .filter((p) => p.mesa === mesa && p.status !== 'finalizado')
      .flatMap((p) => (p.itens ?? []) as ItemPedido[])
      .reduce<ItemPedido[]>((acc, i) => {
        const igual = acc.find((x) => x.idProduto === i.idProduto && x.observacao === i.observacao);
        if (igual) igual.quantidade += i.quantidade; else acc.push({ ...i });
        return acc;
      }, []);
    return json({ aberta: true, mesa, itens });
  }

  if (caminho === '/api/mesa/pedido' && metodo === 'POST') {
    if (!mesa) return json({ erro: 'Sua sessão de mesa não está aberta. Escaneie o QR de novo.' }, 401);
    try {
      const itens = reconstruirPedido(corpo?.itens);
      const linhas = bancoDemo.ler('pedidos');
      const nova = { id: bancoDemo.novoId(), mesa, status: 'pendente', origem: 'cliente', itens,
        created_at: new Date().toISOString() };
      bancoDemo.gravar('pedidos', [...linhas, nova], 'INSERT', nova);
      return json({ ok: true });
    } catch (e) {
      return json({ erro: e instanceof PedidoInvalido ? e.message : 'Pedido inválido.' }, 400);
    }
  }

  if (caminho === '/api/feedback' && metodo === 'POST') {
    const mensagem = String(corpo?.mensagem ?? '').trim();
    if (mensagem.length < 3) return json({ erro: 'Escreva um pouco mais.' }, 400);
    const linhas = bancoDemo.ler('feedbacks');
    bancoDemo.gravar('feedbacks', [{ id: bancoDemo.novoId(), mensagem, criado_em: new Date().toISOString(), lido: false }, ...linhas], 'INSERT');
    return json({ ok: true });
  }

  if (caminho === '/api/admin/feedbacks') {
    const linhas = bancoDemo.ler('feedbacks');
    if (metodo === 'PATCH') {
      bancoDemo.gravar('feedbacks', linhas.map((f) => (f.id === corpo?.id ? { ...f, lido: !!corpo?.lido } : f)));
      return json({ ok: true });
    }
    return json({ feedbacks: linhas });
  }

  if (caminho === '/api/admin/sessoes') {
    const linhas = bancoDemo.ler('sessoes_mesa');
    if (metodo === 'PATCH') {
      bancoDemo.gravar('sessoes_mesa', linhas.filter((s) => s.mesa !== corpo?.mesa));
      return json({ ok: true });
    }
    return json({ sessoes: linhas, teto: 30 });
  }

  if (caminho === '/api/admin/voz') return json({ falas: [], exemplos: [], ok: true });

  if (caminho.startsWith('/api/mesa/voz')) {
    return json({ erro: 'O pedido por voz não está disponível neste protótipo.' }, 503);
  }

  return json({ erro: 'Rota não simulada no protótipo.' }, 404);
}

let instalado = false;
export function instalarApiSimulada() {
  if (instalado || typeof window === 'undefined') return;
  instalado = true;
  const original = window.fetch.bind(window);
  window.fetch = async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
    const caminho = new URL(url, window.location.origin).pathname.replace(/^.*?(\/api\/)/, '/api/');
    if (!caminho.startsWith('/api/')) return original(entrada, init);
    let corpo: any = null;
    try { corpo = init?.body ? JSON.parse(String(init.body)) : null; } catch { /* */ }
    await new Promise((r) => setTimeout(r, 150));
    return responder(caminho, (init?.method ?? 'GET').toUpperCase(), corpo);
  };
}
