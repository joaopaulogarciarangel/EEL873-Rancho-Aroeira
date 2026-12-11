import { PRODUTOS } from '@/data/cardapio';
import { acompanhamentosDoCliente, exigePonto, limiteAcompanhamentos, PONTOS_CARNE } from '@/data/opcoes';
import {
  montarIdFinal, montarNome, montarObservacao, novoUid, saborDoCardapio,
  type ItemBruto, type ItemPedido,
} from './pedido';

export type { ItemBruto };

export class PedidoInvalido extends Error {}

const QTD_MAX_POR_ITEM = 20;
const ITENS_MAX = 40;
const ACOMP_MAX_POR_TIPO = 10;

function reconstruirItem(bruto: ItemBruto): ItemPedido {
  const produto = PRODUTOS.find((p) => p.id === bruto.idProduto);
  if (!produto) throw new PedidoInvalido(`Produto desconhecido: ${bruto.idProduto}`);

  const quantidade = Math.trunc(Number(bruto.quantidade));
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > QTD_MAX_POR_ITEM) {
    throw new PedidoInvalido(`Quantidade inválida para ${produto.nome}`);
  }

  const opcoes = produto.opcoesTamanho ?? [];
  let opcao: (typeof opcoes)[number] | undefined;
  if (opcoes.length > 0) {
    opcao = opcoes.find((o) => o.idOpcao === bruto.idOpcao);
    if (!opcao) throw new PedidoInvalido(`Escolha o tamanho de ${produto.nome}`);
  } else if (bruto.idOpcao) {
    throw new PedidoInvalido(`${produto.nome} não tem opção de tamanho`);
  }

  const ponto = (bruto.ponto ?? '').trim();
  if (exigePonto(produto.categoria)) {
    if (!(PONTOS_CARNE as readonly string[]).includes(ponto)) {
      throw new PedidoInvalido(`Escolha o ponto de ${produto.nome}`);
    }
  } else if (ponto) {
    throw new PedidoInvalido(`${produto.nome} não leva ponto`);
  }

  const permitidos = acompanhamentosDoCliente(produto.categoria);
  const acomps: Record<string, number> = {};
  for (const [nome, valor] of Object.entries(bruto.acomps ?? {})) {
    const qtd = Math.trunc(Number(valor));
    if (!qtd) continue;
    if (!permitidos.includes(nome)) {
      throw new PedidoInvalido(`Acompanhamento indisponível: ${nome}`);
    }
    if (qtd < 0 || qtd > ACOMP_MAX_POR_TIPO) {
      throw new PedidoInvalido(`Quantidade inválida de ${nome}`);
    }
    acomps[nome] = qtd;
  }

  const limite = limiteAcompanhamentos(produto.categoria);
  const totalAcomps = Object.values(acomps).reduce((a, b) => a + b, 0);
  if (limite > 0 && totalAcomps > limite) {
    throw new PedidoInvalido(
      `${produto.nome} aceita no máximo ${limite} acompanhamentos`,
    );
  }

  const sabores = produto.sabores ?? [];
  const sabor = saborDoCardapio(produto, bruto.sabor);
  if (sabores.length) {
    if (!sabor) {
      throw new PedidoInvalido(`Escolha o sabor de ${produto.nome}: ${sabores.join(' ou ')}`);
    }
  } else if (bruto.sabor) {
    throw new PedidoInvalido(`${produto.nome} não leva sabor`);
  }

  return {
    uid: novoUid(),
    idProduto: montarIdFinal(produto.id, opcao?.idOpcao),
    nome: montarNome(produto, opcao?.rotulo),
    preco: opcao?.preco ?? produto.preco,
    quantidade,
    observacao: montarObservacao(ponto, acomps, sabor),
    setor: produto.setor,
  };
}

export function reconstruirPedido(brutos: unknown): ItemPedido[] {
  if (!Array.isArray(brutos) || brutos.length === 0) {
    throw new PedidoInvalido('Pedido vazio');
  }
  if (brutos.length > ITENS_MAX) {
    throw new PedidoInvalido('Pedido grande demais');
  }

  const itens = brutos.map((b) => reconstruirItem(b as ItemBruto));

  return itens.reduce<ItemPedido[]>((acc, item) => {
    const igual = acc.find(
      (i) => i.idProduto === item.idProduto && i.observacao === item.observacao,
    );
    if (igual) {
      igual.quantidade += item.quantidade;
      return acc;
    }
    return [...acc, item];
  }, []);
}
