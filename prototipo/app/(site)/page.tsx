import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from './_componentes/Navbar';
import Rodape from './_componentes/Rodape';
import { WHATSAPP } from './_componentes/navegacao';
import SeloHorario from './_componentes/SeloHorario';
import MuralAroeira from './_componentes/MuralAroeira';
import { PRODUTOS } from '@/data/cardapio';
import { LOCAL, MAPA, ENDERECO_LINHA_1, ENDERECO_LINHA_2 } from '@/lib/local';

const CORTES_DESTAQUE = [
  { id: 'c1', foto: '/site/cardapio/picanha.jpg', alt: 'Picanha fatiada em tábua de madeira escura' },
  { id: 'c4', foto: '/site/cardapio/chorizo.jpg', alt: 'Bife de chorizo sendo fatiado à faca' },
  { id: 'c3', foto: '/site/cardapio/lomo.jpg', alt: 'Bife de lomo fatiado sobre tábua' },
] as const;

const LAZER = [
  {
    slug: 'kids',
    nome: 'Espaço kids',
    titulo: 'Balanço no gramado, à vista da mesa',
    texto:
      'O escorregador fica no campo aberto, entre as mesas e o pasto. Dá para almoçar de olho neles sem levantar da cadeira.',
    foto: '/site/lazer/espaco-kids.jpg',
    alt: 'Crianças brincando no balanço e no gramado do Rancho Aroeira ao fim da tarde, com o salão ao fundo',
  },
  {
    slug: 'animais',
    nome: 'Bicho de perto',
    titulo: 'O curral fica a poucos passos da mesa',
    texto:
      'O gado nelore chega na cerca e deixa olhar. Para muita criança da cidade, é a primeira vez que um boi fica desse tamanho.',
    foto: '/site/lazer/animais.jpg',
    alt: 'Famílias com crianças junto à cerca do curral, observando o gado nelore de perto',
  },
  {
    slug: 'pescaria',
    nome: 'Pescaria',
    titulo: 'O píer de madeira sobre o lago',
    texto:
      'Do lado do salão, dando para ver da mesa. Vara na mão e a paciência que vier junto.',
    foto: '/site/lazer/pescaria.jpg',
    alt: 'Criança pescando sentada no píer de madeira sobre o lago do Rancho Aroeira',
  },
  {
    slug: 'cavalo',
    nome: 'A cavalo',
    titulo: 'Tem cavalo no pasto',
    texto:
      'A criança sobe, alguém leva pela rédea e dá a volta no passo. Sem pressa, que aqui ninguém tem.',
    foto: '/site/lazer/cavalos.jpg',
    alt: 'Cavalo selado no pasto do Rancho Aroeira, com o cavaleiro montado sob o céu aberto',
  },
] as const;

function separarNome(nome: string) {
  const casou = nome.match(/^(.+?)\s*\((.+)\)$/);
  return casou ? { titulo: casou[1], gloss: casou[2] } : { titulo: nome, gloss: '' };
}

function precoPara2(id: string) {
  const produto = PRODUTOS.find((p) => p.id === id);
  const opcao = produto?.opcoesTamanho?.find((o) => o.idOpcao === 'p2');
  return opcao ? `Para 2 · R$ ${opcao.preco.toFixed(0)}` : '';
}

export const metadata: Metadata = {
  title: 'Rancho Aroeira — Churrasco na pedra na BR 356',
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <>
      <Navbar atual="/" />

      <header className="hero">
        <div className="hero__bg">
          <Image
            src="/site/hero-churrasco.jpg"
            alt="Cupim assado sendo servido na cumbuca de madeira"
            fill
            priority
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        </div>
        <div className="hero__halo" />
        <div className="hero__scrim" />

        <div className="hero__inner">
          <SeloHorario />

          <div className="hero__marca">
            <h1 className="hero__nome">
              <span>Rancho Aroeira</span>
            </h1>
            <span className="hero__tipo">Churrasco na pedra</span>
          </div>

          <div className="regua" aria-hidden="true">
            <span className="regua__linha regua__linha--esq" />
            <span className="regua__grau">350&nbsp;°C</span>
            <span className="regua__linha regua__linha--dir" />
          </div>

          <p className="hero__tagline">Você termina o ponto na mesa</p>

          <div className="hero__cta">
            <a
              className="btn btn--pedra"
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reservar mesa
            </a>
            <Link className="btn btn--claro" href="/cardapio">
              Ver o cardápio
            </Link>
          </div>

          <div className="hero__pe">
            <span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              BR 356, km 174 · Curva de Grussaí
            </span>
            <span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              Sexta a domingo · 11h30 às 15h30
            </span>
          </div>
        </div>

        <a className="hero__cue" href="#a-casa" aria-label="Ir para a próxima seção">
          <span>Role</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </header>

      <section className="section--casa" id="a-casa">
        <MuralAroeira lado="esq" />
        <MuralAroeira lado="dir" />

        <div className="section__content">
          <header>
            <p className="section__subtitle" data-aos="fade-up">BR 356 · km 174</p>
            <div className="line-sep" data-aos="sep-down" />
            <h2 className="section__title section__title--versos title-w-border" data-aos="fade-up">
              Na pedra que chega a 350 graus<br />
              No corte que sela na hora<br />
              No ponto que é você quem dá<br />
              Churrasco perto de você
            </h2>
          </header>

          <div className="text-block" data-aos="fade-up" data-aos-delay="120">
            <p>
              O Rancho Aroeira é um <strong>quiosque de churrasco</strong> na BR 356,
              pouco antes da Curva de Grussaí. Aroeira é o nome de uma árvore da
              restinga — a mesma faixa de mata que a estrada atravessa até o mar.
            </p>
            <p>
              Aqui a carne não chega pronta. Ela vem <strong>selada na pedra</strong>,
              aquecida entre 250 e 350 graus, e continua cozinhando na mesa enquanto a
              pedra guarda o calor. <strong>O ponto não sai da cozinha</strong>: é você
              quem decide a hora de parar.
            </p>
            <p>
              São <strong>três dias por semana</strong>, só no almoço — sexta, sábado e
              domingo, das 11h30 às 15h30. Quem passa pela estrada no fim de semana já
              sabe o horário: a pedra começa a esquentar às 11h30.
            </p>
          </div>

          <div className="arrow-sep" data-aos="slide-down" aria-hidden="true">
            <svg width="22" height="34" viewBox="0 0 24 36" fill="none" stroke="currentColor"
              strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v29M5 25l7 7 7-7" />
            </svg>
          </div>

          <a
            className="btn btn--contorno"
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            data-aos="fade-up"
          >
            Reservar mesa
          </a>
        </div>
      </section>

      <section className="section--cardapio" id="cardapio">
        <div className="cardapio__grid">
          <div className="cardapio__intro">
            <span className="t-label" data-aos="fade-up">Do cardápio</span>
            <h2 className="cardapio__titulo" data-aos="fade-up" data-aos-delay="60">
              Três cortes
              <em>que vão à pedra</em>
            </h2>
            <p className="cardapio__texto" data-aos="fade-up" data-aos-delay="120">
              A peça inteira sela na pedra e vai para a mesa ainda cozinhando. Cada
              corte serve duas ou quatro pessoas, com acompanhamentos à escolha.
            </p>
            <Link
              className="btn btn--ouro"
              href="/cardapio"
              data-aos="fade-up"
              data-aos-delay="180"
            >
              Ver o cardápio
            </Link>
          </div>

          <div className="cortes">
            {CORTES_DESTAQUE.map((corte, i) => {
              const produto = PRODUTOS.find((p) => p.id === corte.id);
              if (!produto) return null;
              const { titulo, gloss } = separarNome(produto.nome);

              return (
                <Link
                  key={corte.id}
                  href="/cardapio"
                  className="corte"
                  data-aos="fade-up"
                  data-aos-delay={String(i * 90)}
                >
                  <span className="corte__calor" aria-hidden="true" />
                  <div className="corte__foto">
                    <Image
                      src={corte.foto}
                      alt={corte.alt}
                      width={800}
                      height={1067}
                      sizes="(max-width: 1000px) 45vw, 250px"
                    />
                  </div>
                  <div className="corte__info">
                    <span className="corte__nome">{titulo}</span>
                    {gloss && <span className="corte__gloss">{gloss}</span>}
                    <span className="corte__preco">{precoPara2(corte.id)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section--lazer" id="lazer" aria-labelledby="lazer-titulo">
        <div className="lazer__cabeca">
          <span className="t-label" data-aos="fade-up">Além da mesa</span>
          <h2 className="lazer__titulo" id="lazer-titulo" data-aos="fade-up" data-aos-delay="60">
            O almoço acaba.
            <em>O domingo não.</em>
          </h2>
          <p className="lazer__lead" data-aos="fade-up" data-aos-delay="120">
            A casa é um quiosque de beira de estrada com um pasto inteiro em volta.
            Enquanto a pedra esfria, tem o que fazer aqui fora.
          </p>
        </div>

        <div className="lazer__linhas">
          {LAZER.map((item, i) => (
            <article
              className={`linha ${i % 2 === 1 ? 'linha--espelho' : ''}`}
              key={item.slug}
              data-aos="fade-up"
            >
              <figure className="linha__foto">
                <Image
                  src={item.foto}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 820px) 100vw, 52vw"
                  style={{ objectFit: 'cover' }}
                />
              </figure>

              <div className="linha__texto">
                <span className="linha__nome">{item.nome}</span>
                <h3 className="linha__titulo">{item.titulo}</h3>
                <p>{item.texto}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section--onde" id="onde-fica">
        <MuralAroeira lado="esq" />
        <MuralAroeira lado="dir" />

        <div className="section__content">
          <div className="line-sep" data-aos="sep-down" />
          <h2 className="section__title title-w-border" data-aos="fade-up">
            Onde a gente fica
          </h2>
        </div>

        <div className="onde__grid">
          <div className="ficha" data-aos="fade-up" data-aos-delay="80">
            <div className="ficha__linha">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <span className="ficha__rotulo">Endereço</span>
                <p className="ficha__valor">
                  {ENDERECO_LINHA_1}
                  <small>{ENDERECO_LINHA_2}</small>
                </p>
              </div>
            </div>

            <div className="ficha__linha">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <div>
                <span className="ficha__rotulo">Funcionamento</span>
                <p className="ficha__valor">
                  Sexta a domingo, 11h30 às 15h30
                  <small>Só almoço. De segunda a quinta a casa não abre.</small>
                </p>
              </div>
            </div>

            <div className="ficha__linha">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" />
              </svg>
              <div>
                <span className="ficha__rotulo">Telefone</span>
                <p className="ficha__valor">
                  <a href={`tel:${LOCAL.telefoneE164}`}>{LOCAL.telefone}</a>
                </p>
              </div>
            </div>

            <div className="ficha__acoes">
              <a className="btn btn--pedra" href={MAPA.rota} target="_blank" rel="noopener noreferrer">
                Traçar rota
              </a>
              <a className="btn btn--contorno" href={MAPA.waze} target="_blank" rel="noopener noreferrer">
                Abrir no Waze
              </a>
            </div>
          </div>

          <div className="mapa" data-aos="fade-up" data-aos-delay="160">
            <iframe
              src={MAPA.embed}
              title={`Mapa da localização do ${LOCAL.nome}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <p className="mapa__aviso">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
              É beira de estrada — o ponto no mapa é o portão
            </p>
          </div>
        </div>
      </section>

      <Rodape />
    </>
  );
}
