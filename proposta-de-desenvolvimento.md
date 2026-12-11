# Proposta de Desenvolvimento — Sistema de Gestão do Rancho Aroeira

**EEL873 — Engenharia de Software · Escola Politécnica da UFRJ · 2026/2**
**Grupo F:** João Paulo Garcia · Gabriel dos Santos Percu Saldanha · Henrique Gebara · Danilo Santiago Baptista

> ### ▶ Protótipo navegável do sistema
> **[https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/)**
> Telas de garçom, cozinha, gerência, cardápio da mesa e site público, com dados de exemplo. Abre direto, sem login.

| | |
|---|---|
| **Protótipo navegável** | **[https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/)** |
| Repositório | https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira |
| Página do projeto | https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/ |

## Sumário

1. Apresentação da proposta
2. Contexto, problema e solução proposta
3. Partes interessadas
4. Desejos das partes interessadas e priorização (MoSCoW)
5. Proposta de valor (pirâmides B2B e B2C)
6. Histórias do usuário
7. Casos de uso
8. Plano do projeto (escopo, EAP, rede, cronograma, recursos e BAC)
9. Protótipo navegável
10. Considerações finais e próximos passos

---

## 1. Apresentação da proposta

Este documento é a **proposta de desenvolvimento** do Grupo F para o projeto da cadeira: um **sistema de gestão para o Rancho Aroeira**, quiosque de churrascaria à beira da BR-356 (km 174, Curva de Grussaí, São João da Barra/RJ), especializado em carnes servidas na pedra, que abre só no almoço de sexta a domingo e tem 15 mesas.

A proposta consolida, já corrigidos, todos os trabalhos feitos ao longo da disciplina: parte do problema e das partes interessadas, levanta e prioriza os requisitos, mostra o valor que o sistema entrega, especifica o comportamento esperado em histórias do usuário e casos de uso, planeja o projeto (escopo, prazo, recursos e custo) e apresenta um **protótipo navegável das telas**, publicado no GitHub Pages (https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/), como esboço da solução.

**Correspondência com as tarefas da disciplina.** Cada tarefa do projeto está nesta proposta e, na versão completa, no repositório GitHub, que guarda a evolução do trabalho:

| # | Tarefa da disciplina | Seção | Material no repositório |
|---|---|---|---|
| 1 | Descrição informal do projeto da cadeira | 2 | [README](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira#1-proposta-inicial-informal) |
| 2 | Partes interessadas | 3 | [planilhas/1-partes-interessadas.xlsx](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/planilhas/1-partes-interessadas.xlsx) |
| 3 | Quais os desejos de suas partes interessadas? | 4 | [desejos-partes-interessadas.md](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/desejos-partes-interessadas.md) |
| 4 | Divulgue o seu projeto + Pirâmide do Valor B2B, B2C | 5 | [README](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira#3-análise-de-valor) · [página do projeto](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/) |
| 5 | Histórias do usuário | 6 | [planilhas/2-historias-do-usuario.xlsx](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/planilhas/2-historias-do-usuario.xlsx) |
| 6 | Casos de uso | 7 | [casos-de-uso.md](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/casos-de-uso.md) |
| 7 | Gestão de projeto | 8 | [planejamento.md](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/planejamento.md) |
| — | **Protótipo navegável** | 9 | **[https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/)** · código em [`prototipo/`](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/tree/main/prototipo) |

---

## 2. Contexto, problema e solução proposta

**Descrição informal** (texto enviado ao professor na abertura do trabalho):

> Boa noite, professor! Como deve estar aparecendo, esse é o grupo F. Um dos integrantes que sou eu (João Paulo Garcia) tem um pai que acabou de abrir um quiosque de churrascaria na beira da estrada. Sou de Campos dos Goytacazes e fica mais no interior ainda de campos, bem rústico e pouca tecnologia.
>
> Nisso, pensamos em desenvolver um sistema para que meu pai trabalhe melhor operacionalmente na churrascaria. Nesse sentido, o escopo seria fazer um sistema em que o garçom faça pedidos pelo celular e os pedidos fossem para um monitor da cozinha com os pratos que devem ser preparados. Isso porque atualmente é tudo feito a mão e no papel.
>
> Além disso, ter uma página de gerenciamento que tenha algumas seções como KPIs do dia/semana/mês/ano, uma seção de monitoramento das mesas do salão com os pedidos e comandas. Além de salvar o histórico de vendas para fazer análises posteriormente e extrair insights da operação.
>
> Isso pensando e abstraindo inicialmente, pode ser que o projeto se desenvolva mais ao ser produzido e com as possíveis necessidades do meu pai.

**O problema.** Comandas em papel: o garçom anota, leva à cozinha, a cozinha prepara pela ordem em que os papéis chegam e o caixa soma tudo à mão. Os problemas típicos são comanda perdida ou ilegível, item esquecido, ponto da carne trocado, demora no pico do almoço, conta conferida item a item e **nenhum registro** das vendas.

**Partes do sistema** (o núcleo vem da proposta inicial; as extensões são as "possíveis necessidades" que a proposta já previa e que serão confirmadas com o dono ao longo do projeto):

| Parte | Quem usa | O que faz |
|---|---|---|
| **App do garçom** (núcleo) | Garçons | Abrir a mesa, lançar pedidos pelo celular (com ponto da carne e acompanhamentos), enviar à cozinha e ao bar, fechar a conta |
| **Monitor da cozinha** (núcleo) | Cozinha | Ver os pedidos em tempo real, em ordem de chegada, com alerta de pedido novo e tempo de espera; marcar como pronto |
| **Painel do gestor** (núcleo) | Dono / gestor | KPIs do dia, semana, mês e ano; mesas do salão com pedidos e comandas; caixa; histórico de vendas exportável para análise |
| Controle financeiro (extensão) | Dono | Taxa de serviço de 10% e sua divisão entre a equipe; estoque de insumos; demonstrativos semanais |
| Pedido do cliente pela mesa (extensão) | Clientes | QR code em cada mesa: o cliente vê o cardápio, pede pelo próprio celular e acompanha a comanda da mesa |
| Pedido por voz com IA (extensão) | Clientes | Na mesa, o cliente **fala ou escreve** o pedido em linguagem natural ("uma picanha para dois, ao ponto, com farofa e duas cocas"); uma IA interpreta a fala, monta os itens com tamanho, ponto e acompanhamentos, **pergunta quando o pedido é ambíguo** ("qual picanha?") e o cliente confirma antes de enviar à cozinha. A IA nunca define preço nem envia sozinha: os itens passam pelas mesmas regras do cardápio |
| Site público (extensão) | Clientes e público | Cardápio com preços, horário (aberto/fechado agora), como chegar, reservas, orçamento de eventos e um canal de recados anônimos |

**Restrições do contexto.** Equipe e clientes com **pouca familiaridade com tecnologia** (interface muito simples, sem instalar aplicativo), uso **pelo celular**, beira de estrada com **internet instável**, e **orçamento baixo** de uma empresa familiar recém-aberta — inclusive para a IA, que deve priorizar serviços com plano gratuito e ter limite de uso por mesa.

---

## 3. Partes interessadas

Foram identificadas **12 partes interessadas**, classificadas por poder na organização e influência no projeto, pelo modelo de saliência (poder, legitimidade e urgência), pelo interesse e pelo engajamento atual.

| Parte interessada | Necessidades (o quê) | Poder | Influência | P / L / U | Interesse | Engajamento |
|---|---|---|---|---|---|---|
| Proprietário (patrocinador) | Acompanhar pedidos, caixa, faturamento, comissão dos 10% e estoque em tempo real; divulgar a casa na internet (site, cardápio e reservas) | ALTO | ALTO | ALTO / ALTO / ALTO | ALTO | LIDERA |
| Desenvolvedor / gerente do projeto | Requisitos claros e acesso à operação real do restaurante para validar o sistema; infraestrutura (hospedagem e banco de dados) com custo próximo de zero | MÉDIO | ALTO | MÉDIO / ALTO / MÉDIO | ALTO | LIDERA |
| Garçons | Lançar os pedidos das 15 mesas pelo celular, enviá-los direto à cozinha e ao bar e fechar a conta com taxa de serviço e forma de pagamento | BAIXO | MÉDIO | BAIXO / ALTO / ALTO | ALTO | NEUTRO |
| Equipe da cozinha | Receber os pedidos na ordem de chegada, com ponto da carne e acompanhamentos legíveis, e sinalizar quando o prato fica pronto | BAIXO | MÉDIO | BAIXO / ALTO / ALTO | MÉDIO | APÓIA |
| Clientes do salão | Consultar cardápio e preços, pedir pelo celular da mesa (QR code) e acompanhar a comanda sem depender do garçom | BAIXO | BAIXO | MÉDIO / ALTO / MÉDIO | MÉDIO | DESCONHECE |
| Público do site (clientes em potencial) | Saber se a casa está aberta, como chegar pela BR-356 (km 174), ver cardápio e preços, reservar mesa e pedir orçamento de evento | BAIXO | BAIXO | BAIXO / MÉDIO / BAIXO | BAIXO | DESCONHECE |
| Fornecedores de insumos | Receber os pedidos de reposição com antecedência e nas quantidades corretas | BAIXO | BAIXO | BAIXO / MÉDIO / BAIXO | BAIXO | DESCONHECE |
| Fornecedores de tecnologia (nuvem) | Uso dentro dos termos e dos limites de cada plano (cotas de requisições e armazenamento) | BAIXO | MÉDIO | MÉDIO / MÉDIO / BAIXO | BAIXO | DESCONHECE |
| Órgãos fiscais | Vendas registradas e documentadas conforme a legislação fiscal (emissão de nota ou cupom fiscal) | ALTO | BAIXO | ALTO / ALTO / BAIXO | BAIXO | DESCONHECE |
| Órgão de proteção de dados | Dados pessoais de clientes e funcionários (reservas, pedidos de orçamento de eventos e logins da equipe) tratados com finalidade, transparência, segurança e prazo de retenção definidos | ALTO | BAIXO | ALTO / ALTO / BAIXO | BAIXO | DESCONHECE |
| Usuários mal-intencionados (classe desfavorecida) | O sistema deve IMPEDIR: pedido falso ou com preço adulterado, acesso à comanda de outras mesas e spam de recados | BAIXO | MÉDIO | MÉDIO / BAIXO / ALTO | BAIXO | DESCONHECE |
| Concorrentes locais | Manter a própria clientela (recebem valor negativo do projeto) | BAIXO | BAIXO | BAIXO / BAIXO / BAIXO | BAIXO | DESCONHECE |

**Leitura do quadro.** O proprietário (alto em tudo, *lidera*) é o patrocinador e define o núcleo do sistema. Garçons e cozinha têm interesse alto e poder baixo: são os usuários diários, e o sucesso depende de os garçons passarem de *neutros* a *apoiadores*. Fisco e ANPD têm poder alto e influência baixa: não pedem funcionalidades, mas impõem restrições obrigatórias (registro de toda venda e proteção de dados). Usuários mal-intencionados e concorrentes são partes interessadas **negativas**: seus desejos são bloqueados ou não atendidos.

---

## 4. Desejos das partes interessadas e priorização MoSCoW

Para **cada uma das 12 partes interessadas** foram levantados **5 desejos** (60 no total), depois consolidados e priorizados pelo método **MoSCoW**. A lista completa, por parte interessada, está em [desejos-partes-interessadas.md](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/desejos-partes-interessadas.md).

#### Must have — sem isto o sistema não substitui o papel

| Desejo | Partes interessadas |
|---|---|
| Lançar pedido pelo celular e enviá-lo à cozinha e ao bar | Garçons (G1) |
| Ponto da carne e acompanhamentos em listas, legíveis na cozinha | Garçons (G2), Cozinha (K2) |
| Monitor da cozinha em tempo real, em ordem de chegada, só com itens da cozinha | Cozinha (K1, K3) |
| Situação das mesas para o garçom e para o dono | Garçons (G3), Proprietário (P1) |
| Fechamento da conta com taxa de serviço e forma de pagamento; toda venda registrada | Proprietário (P2), Fisco (R1, R2, R3) |
| Histórico de vendas exportável | Proprietário (P3) |
| Proteção do pedido pelo QR: sessão por mesa, preço calculado no servidor, comanda só da própria mesa | Mal-intencionados (X1, X2, X3) |
| Autenticação da equipe e proteção dos dados pessoais | ANPD (L1, L2), Fornecedores de tecnologia (N3) |
| Custo próximo de zero, dentro dos limites e termos dos planos gratuitos | Desenvolvedores (D2), Fornecedores de tecnologia (N1, N2) |
| Acesso à operação real para validar os requisitos | Desenvolvedores (D1) |

#### Should have — importante, mas a operação básica funciona sem

| Desejo | Partes interessadas |
|---|---|
| KPIs do dia, semana, mês e ano | Proprietário (P4) |
| Divisão dos 10% e comissão correta; estoque com nível mínimo | Proprietário (P5), Garçons (G4), Fornecedores de insumos (F3) |
| Item avulso e correção da comanda | Garçons (G5) |
| Alerta sonoro e tempo de espera na cozinha | Cozinha (K4, K5) |
| Cardápio, pedido e comanda pelo QR code da mesa | Clientes do salão (C1, C2, C3) |
| Site com horário, rota e cardápio | Público do site (S1, S2, S3), Proprietário (P5) |
| Cardápio único, publicação sem parar a casa, backup automático | Desenvolvedores (D3, D4, D5) |
| Histórico guardado e exportável para o contador; prazo de retenção | Fisco (R4), ANPD (L4) |
| Recados realmente anônimos; limites contra abuso e spam | ANPD (L3), Mal-intencionados (X4, X5) |
| Monitoramento do consumo da nuvem | Fornecedores de tecnologia (N4) |

#### Could have — desejável, se houver tempo

| Desejo | Partes interessadas |
|---|---|
| Pedido por voz com IA, com aviso e descarte do áudio | Clientes do salão (C4), ANPD (L5) |
| Recados anônimos | Clientes do salão (C5) |
| Reservas e orçamento de eventos pelo site | Público do site (S4) |
| Página da história e do lazer | Público do site (S5) |
| Pedidos de reposição planejados a partir do histórico | Fornecedores de insumos (F1, F2, F4) |

#### Won't have — fora desta versão

| Item | Motivo |
|---|---|
| Nota fiscal eletrônica pelo sistema | Exige integração com a SEFAZ e certificado digital; continua no processo atual (R5) |
| Portal para fornecedores | Fora do objetivo, que é a operação do salão (F5) |
| Assinatura paga de nuvem | O orçamento exige planos gratuitos nesta versão (N5) |
| Desejos dos mal-intencionados | São bloqueados pelos requisitos de proteção (X1–X5) |
| Desejos dos concorrentes | Não são atendidos; representam o valor negativo do projeto (O1–O5) |
| Pagamento online, delivery/retirada e aplicativo instalável | Mudariam o modelo de operação da casa ou contrariam a simplicidade exigida |

---

## 5. Proposta de valor (pirâmides B2B e B2C)

O projeto foi divulgado em um repositório público no GitHub, com página no GitHub Pages (https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/). A análise de valor usou as duas pirâmides de **Elementos do Valor**: a **B2B** (40 elementos), porque o software é "vendido" a uma organização — o próprio restaurante —, e a **B2C** (30 elementos), porque o pedido pela mesa e o site entregam valor diretamente ao cliente do restaurante. Em cada pirâmide foram escolhidos apenas os elementos mais importantes para este cliente.

#### 5.1. Pirâmide B2B — o Rancho Aroeira como cliente

**Compromissos básicos** *(table stakes — sem eles o sistema não é aceito)*

| Elemento | Por que foi escolhido |
|---|---|
| Satisfazer especificações | O garçom precisa lançar o pedido e ele precisa chegar à cozinha, sempre. Se falhar num sábado cheio, o sistema é abandonado e volta o papel |
| Preço aceitável | Empresa familiar recém-aberta: o sistema deve rodar com custo mensal próximo de zero (serviços de nuvem em planos gratuitos) e celulares que a equipe já tem |
| Conformidade regulatória | Reservas e recados guardam dados pessoais de clientes (LGPD); o histórico de vendas precisa bater com o caixa |

**Valor funcional**

| Elemento | Por que foi escolhido |
|---|---|
| Redução de custos | Menos pratos refeitos por erro de comanda, menos desperdício e menos tempo gasto somando contas à mão |
| Aumento de receitas | Mesa atendida mais rápido gira mais no almoço de 4 horas; nenhum item consumido fica fora da conta; o site e as reservas trazem clientes novos |
| Qualidade do produto | O ponto da carne e os acompanhamentos chegam à cozinha exatamente como o cliente pediu — numa casa de cortes na pedra, o ponto **é** o produto |
| Inovação | Pedido por voz com IA, que entende o jeito de falar do cliente, num quiosque de beira de estrada — algo raro mesmo em restaurantes grandes |

**Valor da facilidade de fazer negócios**

| Elemento | Por que foi escolhido |
|---|---|
| Poupar tempo | O pedido vai do celular do garçom ao monitor da cozinha sem ninguém andar até lá |
| Reduzir esforço | Fechar a conta vira um clique, com taxa de serviço e forma de pagamento já calculadas; no pico, o pedido por voz deixa o cliente pedir sozinho e o garçom fica livre para servir |
| Diminuir problemas | Fim da comanda perdida, ilegível ou esquecida — a principal dor da operação em papel |
| Informação | KPIs do dia, semana, mês e ano e o histórico de vendas: o dono passa a saber o que vende, quando e quanto |
| Transparência | O dono enxerga em tempo real as mesas abertas, o que cada uma pediu e o que está atrasado |
| Organização | Pedidos em ordem de chegada na cozinha, separados por setor (cozinha e bar) |
| Integração | Garçom, cozinha, caixa, estoque e relatórios trabalham sobre os mesmos dados, sem redigitar |
| Simplificação | Interface com poucos botões e linguagem do dia a dia, para uma equipe com pouca tecnologia; para o cliente, falar é mais simples que navegar num cardápio de 76 itens |
| Disponibilidade | Funciona no celular, sem instalar nada, de qualquer lugar — inclusive para o dono acompanhar de casa |
| Configurabilidade | Cardápio, preços e número de mesas ajustáveis sem mexer no código |
| Ajuste cultural | O sistema deve caber num quiosque rústico de beira de estrada, não exigir que a casa vire um restaurante de shopping |

**Valor individual**

| Elemento | Por que foi escolhido |
|---|---|
| Redução da ansiedade | O dono deixa de depender da memória e dos papéis para saber se cada mesa foi atendida e cobrada |
| Crescimento e desenvolvimento | A equipe aprende a trabalhar com ferramentas digitais simples, o que aumenta sua qualificação |

**Valor inspiracional**

| Elemento | Por que foi escolhido |
|---|---|
| Visão | O histórico de vendas permite antecipar tendências (dias e pratos mais vendidos, efeito do clima, sazonalidade) e decidir com dados |
| Esperança | Um negócio que acabou de abrir ganha estrutura para crescer sem perder o controle |

**Elementos não escolhidos (e por quê):** *escalabilidade* e *alcance* — é uma casa só, de 15 mesas, sem plano de rede; *expansão da rede* e *marketability* (carreira) — não se aplicam a um negócio familiar; *responsabilidade social* — o sistema não tem impacto social direto além do próprio negócio.

#### 5.2. Pirâmide B2C — o cliente do restaurante

**Valor funcional**

| Elemento | Por que foi escolhido |
|---|---|
| Poupar tempo | Pedir pelo celular da mesa sem esperar o garçom passar, no horário de pico — falando o pedido inteiro de uma vez |
| Informar | Cardápio com fotos e preços, horário com aviso de "aberto agora", rota até o local na rodovia e a comanda da mesa sempre visível |
| Reduzir esforço | Pedir **por voz**, sem procurar item por item no cardápio — importante para quem tem pouca familiaridade com celular; reservar mesa ou pedir orçamento pelo site, sem ligar |
| Evitar problemas | O pedido chega à cozinha como o cliente escolheu (ponto e acompanhamentos), e a conta não traz surpresas |
| Variedade | O cardápio completo à mão, com tamanhos (para 2 ou para 4) e acompanhamentos, ajuda a escolher |
| Conectar com outras pessoas | Mesa com vários celulares compartilha uma só comanda — a família pede junta |

**Valor emocional**

| Elemento | Por que foi escolhido |
|---|---|
| Reduzir ansiedade | Ver a comanda da mesa e o total a qualquer momento; deixar um recado anônimo sem constrangimento |
| Design e estética | O site e o cardápio digital transmitem a identidade rústica da casa (pedra, brasa, aroeira) |
| Diversão e entretenimento | Conversar com um atendente virtual que entende o pedido é uma novidade divertida na mesa; o site mostra o lazer do terreno (espaço kids, pescaria, animais, cavalo), que faz parte da experiência do almoço |

**Valor de mudança de vida**

| Elemento | Por que foi escolhido |
|---|---|
| Afiliação e pertencimento | A página da história da casa (uma família, um terreno à beira da estrada) aproxima o cliente de um negócio familiar do interior |

**Impacto social:** não foi escolhido — o sistema não tem efeito sobre a sociedade além dos clientes e da própria casa.

**Elementos não escolhidos (e por quê):** *fazer dinheiro* e *reduzir custo* para o cliente — o preço do prato não muda com o sistema; *integrar* e *organizar* a vida do cliente — o uso é pontual, durante o almoço; *nostalgia*, *status*, *bem-estar* e *valor terapêutico* — vêm da experiência no restaurante, não do software.

---

## 6. Histórias do usuário

Foram escritas **26 histórias do usuário** no formato do modelo da disciplina (*quem / o que / por que*, mais conversação, confirmação, entrega prevista, onde e estimativa em pontos). A entrega 1 é o núcleo (garçom → cozinha → caixa → histórico), a 2 traz os complementos e a 3 as extensões.

| # | Quem | O que | Por que | Entrega | Pontos |
|---|---|---|---|---|---|
| 1 | Garçom | lançar o pedido da mesa pelo celular | não precisar ir até a cozinha com a comanda de papel | 1 | 5 |
| 2 | Garçom | marcar o ponto da carne e os acompanhamentos escolhendo em listas | a cozinha preparar exatamente o que o cliente pediu | 1 | 3 |
| 3 | Garçom | ver quais mesas estão livres, ocupadas ou aguardando pagamento | saber onde atender primeiro | 1 | 3 |
| 4 | Garçom | lançar um item avulso com nome e preço | registrar algo que não está no cardápio | 2 | 2 |
| 5 | Garçom | corrigir ou retirar um item da comanda | acertar o pedido quando o cliente muda de ideia | 2 | 2 |
| 6 | Garçom | fechar a conta da mesa com a taxa de serviço e a forma de pagamento | o cliente pagar o valor certo | 1 | 3 |
| 7 | Garçom | ver quanto recebi da divisão dos 10% no dia | conferir minha comissão | 3 | 2 |
| 8 | Cozinheiro | ver os pedidos numa tela em ordem de chegada, aparecendo sozinhos | preparar na ordem certa sem procurar papel | 1 | 5 |
| 9 | Cozinheiro | ver só os itens da cozinha | não me confundir com as bebidas, que são do bar | 1 | 2 |
| 10 | Cozinheiro | ser avisado por som quando chega um pedido novo | não deixar pedido esperando no pico | 2 | 1 |
| 11 | Cozinheiro | ver há quanto tempo cada pedido espera e marcar como pronto | priorizar os atrasados e avisar que o prato saiu | 2 | 3 |
| 12 | Proprietário | ver as mesas do salão em tempo real com seus pedidos | acompanhar a operação mesmo de longe | 1 | 5 |
| 13 | Proprietário | fechar a conta no caixa pelo painel | conferir e cobrar as mesas num só lugar | 1 | 3 |
| 14 | Proprietário | guardar o histórico de vendas e exportar em planilha | analisar a operação depois | 1 | 3 |
| 15 | Proprietário | ver os KPIs do dia, semana, mês e ano | saber como o negócio está indo | 2 | 5 |
| 16 | Proprietário | controlar o estoque de insumos com nível mínimo | não faltar carne nem bebida no fim de semana | 3 | 5 |
| 17 | Proprietário | esconder os valores financeiros com um PIN | os garçons não verem o faturamento quando usam o painel | 3 | 2 |
| 18 | Proprietário | cadastrar e alterar produtos e preços do cardápio | manter o cardápio atualizado sem depender do programador | 2 | 3 |
| 19 | Cliente do salão | ver o cardápio com preços pelo celular lendo o QR code da mesa | escolher com calma | 2 | 3 |
| 20 | Cliente do salão | pedir pelo meu celular | não esperar o garçom no horário de pico | 2 | 5 |
| 21 | Cliente do salão | acompanhar a comanda da mesa e o total | saber quanto vou pagar | 2 | 3 |
| 22 | Cliente do salão | pedir por voz, falando como falaria ao garçom | pedir rápido sem procurar item por item | 3 | 8 |
| 23 | Cliente do salão | deixar um recado anônimo para o dono | dar minha opinião sem me identificar | 3 | 2 |
| 24 | Visitante do site | saber se a casa está aberta agora e o horário | não perder a viagem | 2 | 2 |
| 25 | Visitante do site | ver como chegar | encontrar o restaurante na BR-356 | 2 | 1 |
| 26 | Visitante do site | reservar uma mesa ou pedir orçamento de evento | organizar meu almoço ou comemoração sem ligar | 3 | 3 |

**Total: 84 pontos** — Entrega 1: 32 pontos · Entrega 2: 30 pontos · Entrega 3: 22 pontos.

---

## 7. Casos de uso

### 7.1. Diagrama

![Diagrama de casos de uso](diagrama-casos-de-uso.png)

| Ator | Tipo | Papel |
|---|---|---|
| Garçom | Pessoa | Lança pedidos, acompanha as mesas e fecha contas |
| Proprietário | Pessoa | Gestão da casa. **Especializa o Garçom**: faz tudo o que o garçom faz, mais a gestão |
| Cozinheiro | Pessoa | Prepara os pedidos que chegam ao monitor da cozinha |
| Cliente do Salão | Pessoa | Pede e acompanha a comanda pelo celular, lendo o QR code da mesa |
| Visitante do Site | Pessoa | Consulta informações da casa e faz reservas e pedidos de orçamento |
| Serviço de IA | Sistema externo | Transcreve e interpreta a fala do cliente no pedido por voz |

| Ator | Casos de uso |
|---|---|
| Garçom | Lançar Pedido da Mesa · Corrigir Comanda · Consultar Situação das Mesas · Fechar Conta · Consultar Comissão |
| Proprietário | Acompanhar Operação ao Vivo · Consultar Indicadores · Exportar Histórico de Vendas · Distribuir Taxa de Serviço · Gerenciar Estoque · Manter Cardápio · Ler Recados · Gerenciar Mesas Conectadas (e, por herança, todos os do Garçom) |
| Cozinheiro | Acompanhar Pedidos da Cozinha · Marcar Pedido como Pronto |
| Cliente do Salão | Entrar na Mesa pelo QR Code · Pedir pela Mesa · Pedir por Voz · Acompanhar Comanda · Enviar Recado Anônimo |
| Visitante do Site | Consultar Horário e Localização · Consultar Cardápio · Solicitar Reserva · Solicitar Orçamento de Evento |
| Subfunções | **Montar Item do Cardápio** (tamanho, ponto da carne e acompanhamentos), incluída por *Lançar Pedido da Mesa* e *Pedir pela Mesa* · **Autenticar Funcionário**, usada por garçom, proprietário e cozinheiro |



### 7.2. Casos de uso descritos (um por integrante)

Cada integrante descreveu de forma completa um dos maiores casos de uso, no formato expandido (escopo, nível, atores, interessados, pré e pós-condições, garantias, gatilho, cenário principal, fluxos alternativos, requisitos especiais, variações, frequência e questões em aberto):

| Integrante | Caso de uso | Resumo |
|---|---|---|
| João Paulo Garcia | [UC01 — Pedir pela Mesa](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/casos-de-uso/UC01-Joao-Paulo-Garcia.md) | O cliente lê o QR code, monta os itens e envia o pedido; o preço é sempre calculado pelo sistema |
| Gabriel dos Santos Percu Saldanha | [UC02 — Lançar Pedido da Mesa](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/casos-de-uso/UC02-Gabriel-Saldanha.md) | O garçom escolhe a mesa, monta os itens e envia à cozinha e ao bar, separando por setor |
| Henrique Gebara | [UC03 — Fechar Conta](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/casos-de-uso/UC03-Henrique-Gebara.md) | Taxa de serviço opcional de 10%, forma de pagamento, registro da venda, baixa de estoque e cupom |
| Danilo Santiago Baptista | [UC04 — Pedir por Voz](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/casos-de-uso/UC04-Danilo-Baptista.md) | O cliente fala o pedido; a IA interpreta, pergunta quando há dúvida e nada é enviado sem confirmação |

---

## 8. Plano do projeto

### 8.1. Escopo

**Objetivo do projeto.** Desenvolver e implantar um sistema web de gestão para o Rancho Aroeira, churrascaria de Itaperuna (RJ) com 15 mesas, substituindo a comanda de papel por pedidos digitais que vão direto da mesa à cozinha, e dando ao proprietário informações confiáveis de vendas, estoque e comissões.

**Justificativa.** Hoje os pedidos são anotados em papel e levados à cozinha a pé; erros de comanda, demora e falta de histórico de vendas dificultam a operação e a gestão (ver a [proposta](README.md) e os [desejos das partes interessadas](desejos-partes-interessadas.md)).

**Entregas do projeto (o que está no escopo):**

| Entrega | Descrição |
|---|---|
| Requisitos e especificação | Requisitos validados com o proprietário e a equipe; histórias do usuário; diagrama e casos de uso |
| Infraestrutura e segurança | Banco de dados, hospedagem, domínio, login por PIN e perfis de acesso (garçom, cozinha, proprietário) |
| Operação do salão | Cardápio digital; app do garçom (mesas, pedidos, correções); monitor da cozinha e do bar em tempo real |
| Gestão e caixa | Fechamento de conta com taxa de serviço opcional; painel do gestor com indicadores; exportação do histórico; estoque; comissão dos garçons |
| Canais do cliente | Pedido e comanda pelo celular via QR code da mesa; pedido por voz ou texto com IA; site público com horário, localização, cardápio, reservas e orçamentos |
| Testes, treinamento e implantação | Testes em almoços reais, treinamento da equipe e entrada em produção |

**Fora do escopo:** emissão de nota fiscal eletrônica; pagamento on-line pelo celular; delivery e integração com aplicativos de entrega; aplicativo nativo de loja (o sistema roda no navegador); controle financeiro e contábil completo.

**Critérios de aceitação.** Um almoço inteiro operado só pelo sistema, sem comanda de papel; todo pedido lançado aparece na cozinha em poucos segundos; o fechamento de conta bate com a soma dos itens; o proprietário consegue ver e exportar as vendas do dia.

**Premissas.** O restaurante tem internet Wi-Fi no salão; garçons usam o próprio celular; o proprietário dedica parte do tempo às atividades de requisitos, cadastro do cardápio, testes, treinamento e implantação; hospedagem, banco de dados e o serviço de IA do pedido por voz em planos gratuitos; o grupo usa o Claude Code (plano Max) como assistente de programação durante todo o desenvolvimento.

**Restrições.** Prazo do semestre letivo; orçamento pequeno (negócio familiar); equipe de quatro alunos em tempo parcial; o sistema não pode parar o atendimento durante a implantação.

### 8.2. EAP

EAP orientada a entregas, com 6 grupos e 16 pacotes de trabalho (atividades A–P), respeitando a regra dos 100%.

![EAP](eap.png)

### 8.3. Diagrama de rede

Rede de atividades nos nós, com o cálculo das datas mais cedo e mais tarde e das folgas. **Caminho crítico: A → B → C → D → F → K → L → N → O → P — 52 dias úteis.**

![Diagrama de rede](diagrama-rede.png)

### 8.4. Cronograma (linha de base)

Início em **17/08/2026** e término previsto em **29/10/2026**, em dias úteis.

![Gráfico de Gantt](gantt.png)

### 8.5. Recursos e custos

Recursos de trabalho (desenvolvedores do grupo e tempo do proprietário), materiais (monitor da cozinha, impressora térmica, placas de QR code) e a assinatura mensal de uma ferramenta de IA para programação (Claude Code, plano Max) durante os três meses do cronograma. Hospedagem e banco de dados em planos gratuitos.

**Orçamento no término (BAC): R$ 18.000,00** — a linha de base de custo para o gerenciamento do valor agregado (EVM). As tabelas completas de rede, cronograma, recursos e custos por atividade estão em [planejamento.md](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/blob/main/planejamento.md).

---

## 9. Protótipo navegável

Para validar as telas com o proprietário e a equipe antes da implementação completa, o grupo montou um **protótipo navegável** com as interfaces de todos os perfis — não só o site público, mas também as telas internas de **garçom, cozinha e gerência**. Ele roda inteiramente no navegador, publicado no GitHub Pages, com exemplos de pedidos, vendas, estoque e lançamentos já carregados:

> **▶ [https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/)** — página de entrada com um cartão para cada perfil.

| Tela | Perfil | Caso de uso relacionado | Endereço |
|---|---|---|---|
| Site público (início, cardápio, o rancho, eventos, reservas, recados) | Visitante do site | Consultar horário e localização, consultar cardápio, solicitar reserva, enviar recado | [/prototipo/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/) |
| Cardápio da mesa (via QR code) | Cliente do salão | UC01 — Pedir pela Mesa | [/prototipo/cardapio/?mesa=7](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/cardapio/?mesa=7) |
| App do garçom | Garçom | UC02 — Lançar Pedido da Mesa; UC03 — Fechar Conta | [/prototipo/garcom/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/garcom/) |
| Monitor da cozinha | Cozinheiro | Acompanhar pedidos da cozinha; marcar pedido como pronto | [/prototipo/cozinha/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/cozinha/) |
| Painel do gestor (indicadores, operação ao vivo, caixa, histórico, estoque, financeiro, recados) | Proprietário (gerência) | Acompanhar operação, consultar indicadores, exportar histórico, gerenciar estoque, distribuir taxa de serviço | [/prototipo/admin/dashboard/](https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/admin/dashboard/) |

**Como usar.** As telas internas já abrem logadas, e o botão **"Protótipo ▸ telas"**, no canto inferior direito, leva a cada perfil. Depois de "Sair", qualquer e-mail e senha entram; o PIN da área financeira do painel é **1234**. Abrindo o app do garçom e o monitor da cozinha em **abas diferentes do mesmo navegador**, um pedido lançado no garçom aparece na cozinha em tempo real. O botão "Reiniciar dados de exemplo" volta ao estado inicial.

**O que é simulado.** No protótipo não há servidor: o banco de dados e as rotas da aplicação são simulados no próprio navegador (`localStorage`), com **dados fictícios**: pedidos em andamento em seis mesas, cerca de 45 dias de vendas (inclusive as do dia), estoque, comissões, lançamentos financeiros e recados, gerados para a demonstração. A entrada na mesa é feita pelo endereço `?mesa=N`, no lugar do QR code assinado da versão final, e o **pedido por voz** ainda não está disponível nesta versão.

**Tecnologia.** Next.js (React + TypeScript) e Tailwind CSS, exportados como site estático. A arquitetura prevista para a versão final mantém as mesmas telas e troca a camada simulada (`prototipo/lib/supabase.ts` e `prototipo/lib/api-simulada.ts`) pelo banco de dados em nuvem e pelas rotas no servidor. O código está na pasta [`prototipo/`](https://github.com/joaopaulogarciarangel/EEL873-Rancho-Aroeira/tree/main/prototipo) do repositório.

---

## 10. Considerações finais e próximos passos

Esta proposta percorre o ciclo de engenharia de requisitos e de planejamento: do problema descrito informalmente às partes interessadas e seus desejos, priorizados por MoSCoW; da análise de valor às histórias do usuário e aos casos de uso; e daí ao escopo, à EAP, ao cronograma e ao orçamento. O protótipo fecha o ciclo tornando visíveis as decisões tomadas — o caminho *garçom → cozinha → caixa → histórico*, o pedido pela mesa e o painel do gestor.

**Próximos passos propostos:** aprovar a proposta com o proprietário; validar o protótipo com o proprietário, os garçons e a cozinha; substituir a camada simulada pelo banco de dados e pelas rotas reais; implementar o pedido por voz com IA; testar em almoços reais (atividade N do cronograma); treinar a equipe e implantar; e acompanhar custo e prazo pelo valor agregado (EVM) em relação ao BAC de R$ 18.000,00.
