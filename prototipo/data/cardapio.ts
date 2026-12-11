

export const CATEGORIAS = [
  'Carnes Principais',
  'Entradas e Acomp.',
  'Pratos Executivos',
  'Bebidas S/ Alc.',
  'Bebidas Alc.',
  'Sobremesas',
  'Café',
  'Guloseimas'
];

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  categoria: string;
  descricao: string;
  setor: 'cozinha' | 'bar' | 'balcao';
  opcoesTamanho?: { idOpcao: string; rotulo: string; preco: number }[];
  
  sabores?: readonly string[];
}


export const SABORES_SUCO = ['Laranja', 'Limão'] as const;

export const PRODUTOS: Produto[] = [
  
  
  
  
  {
    id: 'c1',
    nome: 'Picanha',
    preco: 0,
    categoria: 'Carnes Principais',
    descricao: 'Escolha 4 acompanhamentos. Anote nas observações.',
    setor: 'cozinha',
    opcoesTamanho: [
      { idOpcao: 'p2', rotulo: 'Para 2 Pessoas', preco: 169.00 },
      { idOpcao: 'p4', rotulo: 'Para 4 Pessoas', preco: 314.00 }
    ]
  },
  {
    id: 'c2',
    nome: 'Picanha Premium (marmoreio)',
    preco: 0,
    categoria: 'Carnes Principais',
    descricao: 'Escolha 4 acompanhamentos. Anote nas observações.',
    setor: 'cozinha',
    opcoesTamanho: [
      { idOpcao: 'p2', rotulo: 'Para 2 Pessoas', preco: 185.00 },
      { idOpcao: 'p4', rotulo: 'Para 4 Pessoas', preco: 343.00 }
    ]
  },
  {
    id: 'c3',
    nome: 'Bife de Lomo (mignon)',
    preco: 0,
    categoria: 'Carnes Principais',
    descricao: 'Escolha 4 acompanhamentos. Anote nas observações.',
    setor: 'cozinha',
    opcoesTamanho: [
      { idOpcao: 'p2', rotulo: 'Para 2 Pessoas', preco: 167.00 },
      { idOpcao: 'p4', rotulo: 'Para 4 Pessoas', preco: 310.00 }
    ]
  },
  {
    id: 'c4',
    nome: 'Bife de Chorizo (contrafilé)',
    preco: 0,
    categoria: 'Carnes Principais',
    descricao: 'Escolha 4 acompanhamentos. Anote nas observações.',
    setor: 'cozinha',
    opcoesTamanho: [
      { idOpcao: 'p2', rotulo: 'Para 2 Pessoas', preco: 152.00 },
      { idOpcao: 'p4', rotulo: 'Para 4 Pessoas', preco: 281.00 }
    ]
  },
  {
    id: 'c5',
    nome: 'Misto (boi/frango/suíno)',
    preco: 0,
    categoria: 'Carnes Principais',
    descricao: 'Escolha 4 acompanhamentos. Anote nas observações.',
    setor: 'cozinha',
    opcoesTamanho: [
      { idOpcao: 'p2', rotulo: 'Para 2 Pessoas', preco: 132.00 },
      { idOpcao: 'p4', rotulo: 'Para 4 Pessoas', preco: 244.00 }
    ]
  },

  
  
  
  { id: 'e1',  nome: 'Carne Seca Acebolada e Aipim Frito (2 pessoas)', preco: 43.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e2',  nome: 'Feijão Amigo',                          preco: 10.00, categoria: 'Entradas e Acomp.', descricao: 'Feijão em grãos com bacon / linguiça + temperos.', setor: 'cozinha' },
  { id: 'e3',  nome: 'Feijão Tropeiro (2 pessoas)',           preco: 29.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e4',  nome: 'Churrasquinho Acebolado (250g)',        preco: 31.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e5',  nome: 'Carne Seca Acebolada (250g)',           preco: 29.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e6',  nome: 'Filé Suíno Cubo Acebolado (250g)',      preco: 24.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e7',  nome: 'Frango em Cubos Acebolado (250g)',      preco: 18.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e8',  nome: 'Linguiça Fatiada Acebolada (300g)',     preco: 22.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e9',  nome: 'Omelete com Queijo',                    preco: 12.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e10', nome: 'Pão de Alho (minibaguete)',             preco: 8.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e11', nome: 'Farofa',                                preco: 8.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e12', nome: 'Farofa de Ovo',                         preco: 12.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e13', nome: 'Batata Rústica',                        preco: 14.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e14', nome: 'Couve',                                 preco: 8.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e15', nome: 'Aipim Frito',                           preco: 16.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e16', nome: 'Molho Vinagrete',                       preco: 9.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e17', nome: 'Banana Frita',                          preco: 8.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e18', nome: 'Queijo com Ervas Especiais',            preco: 10.00, categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e19', nome: 'Cebola',                                preco: 6.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e20', nome: 'Ovo Estrelado',                         preco: 3.00,  categoria: 'Entradas e Acomp.', descricao: '', setor: 'cozinha' },
  { id: 'e21', nome: 'Prato Kids',                            preco: 21.00, categoria: 'Entradas e Acomp.', descricao: 'Frango em cubos + arroz + feijão + batata.', setor: 'cozinha' },

  
  
  
  
  { id: 'pe1',  nome: 'Picanha (180g)',                       preco: 54.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe12', nome: 'Filé Mignon (180g)',                   preco: 54.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe2',  nome: 'Bife de Chorizo (180g)',               preco: 49.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe3',  nome: 'Churrasco Boi (250g)',                 preco: 39.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe4',  nome: 'Churrasco Boi (125g)',                 preco: 30.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe5',  nome: 'Churrasco Suíno (250g)',               preco: 34.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe6',  nome: 'Churrasco Suíno (125g)',               preco: 27.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe7',  nome: 'Churrasco Frango (250g)',              preco: 31.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe8',  nome: 'Churrasco Frango (125g)',              preco: 25.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe9',  nome: 'Carne Seca (200g)',                    preco: 32.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe10', nome: 'Omelete com Queijo',                   preco: 21.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },
  { id: 'pe11', nome: 'Vegetariano (provolone na pedra + omelete)', preco: 35.00, categoria: 'Pratos Executivos', descricao: 'Arroz, feijão, farofa, vinagrete ou couve.', setor: 'cozinha' },

  
  
  
  { id: 'b1',  nome: 'Água (500ml) Sem Gás',           preco: 4.00,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b2',  nome: 'Água (500ml) Com Gás',           preco: 5.00,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b3',  nome: 'Guaravita',                       preco: 3.00,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b4',  nome: 'Suco (Lata)',                     preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b5',  nome: 'Coca Cola Original (Lata)',       preco: 8.00,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b6',  nome: 'Coca Cola Zero (Lata)',           preco: 8.00,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b7',  nome: 'Coca Cola Original (600ml)',      preco: 12.00, categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b8',  nome: 'Coca Cola Zero (600ml)',          preco: 12.00, categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b9',  nome: 'Coca Cola (KS)',                  preco: 6.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b10', nome: 'Mineirinho',                      preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b11', nome: 'Guaraná (Lata)',                  preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b12', nome: 'Guaraná Zero (Lata)',             preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b13', nome: 'Sprite (Lata)',                   preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b14', nome: 'Tônica (Lata)',                   preco: 7.50,  categoria: 'Bebidas S/ Alc.', descricao: '', setor: 'bar' },
  { id: 'b15', nome: 'Suco Natural (Copo 300ml)',       preco: 12.00, categoria: 'Bebidas S/ Alc.', descricao: 'Anote o sabor.', setor: 'bar', sabores: SABORES_SUCO },
  { id: 'b16', nome: 'Suco Natural (Jarra 750ml)',      preco: 25.00, categoria: 'Bebidas S/ Alc.', descricao: 'Anote o sabor.', setor: 'bar', sabores: SABORES_SUCO },
  { id: 'b17', nome: 'Stella Artois (LN)',              preco: 12.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b18', nome: 'Stella Artois Gold (LN)',         preco: 13.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b19', nome: 'Corona (LN)',                     preco: 14.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b20', nome: 'Heineken Zero Álcool (LN)',       preco: 14.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b21', nome: 'Amstel (600ml)',                  preco: 13.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b22', nome: 'Malzbier (LN)',                   preco: 13.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b23', nome: 'Heineken (600ml)',                preco: 19.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b24', nome: 'Original (600ml)',                preco: 16.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b25', nome: 'Caipirinha (Vodka)',              preco: 20.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b26', nome: 'Caipirinha (Cachaça)',            preco: 18.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b27', nome: 'Dose Whisky',                     preco: 20.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b28', nome: 'Dose Vodka',                      preco: 8.00,  categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b29', nome: 'Vinho Importado (Garrafa)',       preco: 70.00, categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b30', nome: 'Taxa de Rolha (por garrafa)',     preco: 6.00,  categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },
  { id: 'b31', nome: 'Dose Cachaça Mineira (Especial)', preco: 9.00,  categoria: 'Bebidas Alc.', descricao: '', setor: 'bar' },

  
  
  
  { id: 's1', nome: 'Pudim da Casa',                                preco: 10.00, categoria: 'Sobremesas', descricao: '', setor: 'cozinha' },
  { id: 's2', nome: 'Sorvete de Creme (2 bolas)',                   preco: 11.00, categoria: 'Sobremesas', descricao: '', setor: 'cozinha' },
  { id: 's3', nome: 'Doce Caseiro (abóbora com coco)',             preco: 12.00, categoria: 'Sobremesas', descricao: '', setor: 'cozinha' },
  { id: 's4', nome: 'Banana Flambada com Sorvete de Creme',        preco: 19.00, categoria: 'Sobremesas', descricao: 'Autoral Rancho Aroeira.', setor: 'cozinha' },

  
  
  
  { id: 'cf1', nome: 'Cafezinho Gourmet com Petit Four', preco: 5.00, categoria: 'Café', descricao: '', setor: 'bar' },

  
  
  
  { id: 'g1', nome: 'Mentos', preco: 4.00, categoria: 'Guloseimas', descricao: '', setor: 'balcao' },
  { id: 'g2', nome: 'Trident', preco: 3.50, categoria: 'Guloseimas', descricao: '', setor: 'balcao' },
];
