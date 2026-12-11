


const RESPOSTAS_SOLTAS =
  /^(premium|normal|zero|lata|garrafa|sim|não|nao|isso|esse|essa|aquele|o primeiro|o segundo|para (duas|quatro)( pessoas)?|de \d+|a de \d+|\d+ ?ml)\.?$/i;

export interface RiscoDeExemplo {
  
  suspeito: boolean;
  
  motivo: string;
  
  atributos: number;
  
  palavras: number;
}

interface ItemEnsinado {
  idProduto?: unknown;
  idOpcao?: unknown;
  ponto?: unknown;
  acomps?: unknown;
  quantidade?: unknown;
}


function contarAtributos(saida: unknown): number {
  const s = saida as { adicionar?: ItemEnsinado[]; ajustar?: ItemEnsinado[] } | null;
  const itens = [
    ...(Array.isArray(s?.adicionar) ? s.adicionar : []),
    ...(Array.isArray(s?.ajustar) ? s.ajustar : []),
  ];

  let total = 0;
  for (const item of itens) {
    if (typeof item.idProduto === 'string' && item.idProduto) total += 1;
    if (typeof item.idOpcao === 'string' && item.idOpcao) total += 1;
    if (typeof item.ponto === 'string' && item.ponto) total += 1;
    if (Array.isArray(item.acomps)) total += item.acomps.length;
    if (typeof item.quantidade === 'number' && item.quantidade > 1) total += 1;
  }
  return total;
}


export function avaliarExemplo(entrada: {
  fala: string;
  carrinhoAntes: unknown[];
  saidaCorreta: unknown;
}): RiscoDeExemplo {
  const fala = (entrada.fala ?? '').trim();
  const palavras = fala.split(/\s+/).filter(Boolean).length;
  const atributos = contarAtributos(entrada.saidaCorreta);
  const temCarrinho = Array.isArray(entrada.carrinhoAntes) && entrada.carrinhoAntes.length > 0;

  if (RESPOSTAS_SOLTAS.test(fala) && !temCarrinho) {
    return {
      suspeito: true,
      atributos,
      palavras,
      motivo:
        `"${fala}" é resposta a uma pergunta, e o exemplo não carrega a pergunta — ` +
        'só o carrinho, que aqui está vazio. O modelo aprenderia a adivinhar o resto.',
    };
  }

  
  if (palavras <= 3 && atributos >= 4) {
    return {
      suspeito: true,
      atributos,
      palavras,
      motivo:
        `${palavras} palavra(s) na fala, mas o exemplo ensina ${atributos} informações ` +
        (temCarrinho
          ? '(o carrinho ajuda, mas não explica tudo). Confira se não vem da fala anterior.'
          : 'e o carrinho está vazio. Quase certo que veio da fala anterior.'),
    };
  }

  return { suspeito: false, motivo: '', atributos, palavras };
}
