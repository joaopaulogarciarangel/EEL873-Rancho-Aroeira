import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../_componentes/Navbar';
import Rodape from '../_componentes/Rodape';
import CorteDoTerreno from './_componentes/CorteDoTerreno';
import { WHATSAPP } from '../_componentes/navegacao';
import './rancho-aroeira.css';

const MOSAICO = [
  {
    foto: '/site/rancho/panela-mesa.jpg',
    alt: 'Panela de cobre com bifes, banana, linguiça e cebola, ao lado do prato de arroz e feijão',
    classe: 'ra-cel--alta',
    legenda: 'A panela chega inteira e cada um se serve',
  },
  {
    foto: '/site/rancho/domingo-cheio.jpg',
    alt: 'O Rancho Aroeira ao fim da tarde com os carros estacionados no gramado',
    classe: 'ra-cel--larga',
    legenda: 'Domingo, meio-dia',
  },
  {
    foto: '/site/rancho/bule-varanda.jpg',
    alt: 'Bule de ágata branco sobre a mesa de madeira, na varanda aberta para o campo',
    classe: '',
    legenda: 'O café fica pronto o dia todo',
  },
  {
    foto: '/site/rancho/tabua-forno.jpg',
    alt: 'Tábuas de madeira com o nome Rancho Aroeira gravado, ao lado do forno de tijolo',
    classe: '',
    legenda: 'As tábuas são da casa',
  },
  {
    foto: '/site/rancho/primavera-telhado.jpg',
    alt: 'Primavera magenta cobrindo o telhado de zinco vermelho contra o céu azul',
    classe: 'ra-cel--alta',
    legenda: 'A primavera tomou o telhado',
  },
  {
    foto: '/site/rancho/casa-campo.jpg',
    alt: 'O Rancho Aroeira visto de longe, telhado vermelho no meio do pasto verde',
    classe: 'ra-cel--larga',
    legenda: 'Do portão, é só isto no meio do campo',
  },
] as const;

export const metadata: Metadata = {
  title: 'O Rancho',
  description:
    'A história do Rancho Aroeira: um terreno alto na BR 356 apontado por Gilberto Paes Rangel, 41 anos de espera e a escola de corte de Roberto Garcia.',
  alternates: { canonical: '/rancho-aroeira' },
};

export default function PaginaORancho() {
  return (
    <>
      <Navbar atual="/rancho-aroeira" />

      <header className="ra-abertura">
        <div className="ra-abertura__foto">
          <Image
            src="/site/rancho/casa-campo.jpg"
            alt="O Rancho Aroeira no meio do pasto, telhado vermelho e primavera florida em primeiro plano"
            fill
            priority
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        </div>
        <div className="ra-abertura__vidro" />

        <div className="ra-abertura__texto">
          <span className="t-label">A história da casa</span>
          <h1 className="ra-abertura__titulo">
            Começou com um homem
            <em>reparando no chão</em>
          </h1>
          <p className="ra-abertura__assinatura">
            Contado por <strong>João José de Assis Rangel</strong>, dono da casa
          </p>
        </div>
      </header>

      <section className="ra-terreno" aria-labelledby="ra-terreno-titulo">
        <div className="ra-terreno__grade">
          <figure className="ra-terreno__prova" data-aos="fade-up">
            <Image
              src="/site/rancho/agua-primavera.jpg"
              alt="A água acumulada no terreno vizinho ao Rancho Aroeira, com primavera florida ao lado"
              width={1400}
              height={1050}
              sizes="(max-width: 900px) 100vw, 46vw"
            />
            <figcaption>A água que ele previu, do lado de fora da cerca</figcaption>
          </figure>

          <div className="ra-terreno__fala" data-aos="fade-up" data-aos-delay="90">
            <h2 id="ra-terreno-titulo">A ideia não foi minha</h2>
            <p>
              Quem viu primeiro foi meu pai, <strong>Gilberto Paes Rangel</strong>. Ele
              olhou para esta faixa de chão na BR 356 e reparou numa coisa que ninguém
              achava importante: aqui o terreno é mais alto que a vizinhança inteira.
            </p>
            <p>
              Numa região que alaga quando a chuva aperta, esse palmo a mais é o que separa
              um lugar que fica de um lugar que vai embora. Ele disse que dali sairia
              alguma coisa. Eu tinha <strong>18 anos</strong> e guardei a frase.
            </p>
          </div>
        </div>

        <div className="ra-terreno__desenho">
          <CorteDoTerreno />
        </div>
      </section>

      <section className="ra-espera" aria-labelledby="ra-espera-titulo">
        <div className="ra-espera__fundo" aria-hidden="true">
          <Image
            src="/site/rancho/pedra-carne.jpg"
            alt=""
            fill
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        </div>

        <div className="ra-espera__interna">
          <p className="t-label" data-aos="fade-up">Entre a frase e a brasa</p>
          <h2 className="ra-espera__titulo" id="ra-espera-titulo" data-aos="fade-up">
            Quarenta e um anos
          </h2>

          <div className="ra-regua" data-aos="fade-up" data-aos-delay="120">
            <div className="ra-marco">
              <span className="ra-marco__idade">18</span>
              <span className="ra-marco__rotulo">Ouvi meu pai</span>
            </div>

            <div className="ra-regua__vao" aria-hidden="true">
              <span className="ra-regua__trilho" />
              <span className="ra-regua__pavio" />
              <span className="ra-regua__brasa" />
            </div>

            <div className="ra-marco ra-marco--fim">
              <span className="ra-marco__idade">59</span>
              <span className="ra-marco__rotulo">Acendi o fogo</span>
            </div>
          </div>

          <blockquote className="ra-fala" data-aos="fade-up" data-aos-delay="200">
            A vida foi passando. A frase não passou.
          </blockquote>
        </div>
      </section>

      <section className="ra-escolas" aria-labelledby="ra-escolas-titulo">
        <header className="ra-escolas__cabeca">
          <span className="t-label" data-aos="fade-up">O que aprendi, e com quem</span>
          <h2 id="ra-escolas-titulo" data-aos="fade-up" data-aos-delay="60">
            Duas escolas numa pedra só
          </h2>
        </header>

        <div className="ra-diptico">
          <article className="ra-escola" data-aos="fade-up" data-aos-delay="80">
            <div className="ra-escola__foto">
              <Image
                src="/site/rancho/terra-lagoa.jpg"
                alt="O terreno do Rancho Aroeira com o lago ao lado e o salão ao fundo"
                width={1600}
                height={900}
                sizes="(max-width: 880px) 100vw, 44vw"
              />
            </div>
            <span className="ra-escola__ordem">O chão</span>
            <h3 className="ra-escola__nome">Gilberto Paes Rangel</h3>
            <p className="ra-escola__papel">Meu pai</p>
            <p className="ra-escola__texto">
              Ensinou a olhar o chão antes de decidir o que vai em cima. Não falava em
              negócio, falava em terra que aguenta. O que ele deixou não é uma receita: é
              um ponto exato, e ele acertou.
            </p>
          </article>

          <article className="ra-escola ra-escola--baixa ra-escola--corte" data-aos="fade-up" data-aos-delay="180">
            <div className="ra-escola__foto">

              <Image
                src="/site/rancho/panela-corte.jpg"
                alt="Panela de ferro com bifes, linguiça, banana e cebola servida na mesa do Rancho Aroeira"
                width={1400}
                height={1070}
                sizes="(max-width: 880px) 100vw, 44vw"
              />
            </div>
            <span className="ra-escola__ordem">O corte</span>
            <h3 className="ra-escola__nome">Roberto Garcia</h3>
            <p className="ra-escola__papel">Argentino</p>
            <p className="ra-escola__texto">
              Entendia de corte como pouca gente, e para ele corte era assunto sério, não
              detalhe de açougue. Aprendi ali o que é ponto e o que é paciência. O que ele
              ensinou continua no cardápio, com o nome que ele usava.
            </p>
          </article>
        </div>
      </section>

      <section className="ra-vida" aria-labelledby="ra-vida-titulo">
        <header className="ra-vida__cabeca">
          <span className="t-label" data-aos="fade-up">O que virou</span>
          <h2 id="ra-vida-titulo" data-aos="fade-up" data-aos-delay="60">
            Um domingo comum
          </h2>
        </header>

        <div className="ra-mosaico">
          {MOSAICO.map((cel, i) => (
            <figure
              className={`ra-cel ${cel.classe}`}
              key={cel.foto}
              data-aos="fade-up"
              data-aos-delay={String((i % 3) * 80)}
            >
              <Image
                src={cel.foto}
                alt={cel.alt}
                fill
                sizes="(max-width: 760px) 50vw, 33vw"
                style={{ objectFit: 'cover' }}
              />
              <figcaption>{cel.legenda}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="ra-hoje" aria-labelledby="ra-hoje-titulo">
        <div className="ra-hoje__interna">
          <p className="t-label" data-aos="fade-up">A casa hoje</p>
          <h2 className="ra-hoje__titulo" id="ra-hoje-titulo" data-aos="fade-up">
            Três dias por semana, só no almoço
          </h2>

          <p className="ra-hoje__texto" data-aos="fade-up" data-aos-delay="100">
            Sexta, sábado e domingo, das 11h30 às 15h30. A pedra sobe a 350&nbsp;°C, a peça
            sela na hora e vai para a mesa ainda cozinhando — o ponto quem dá é você. Do
            jeito que fui aprendendo, e ainda vou.
          </p>

          <blockquote className="ra-fala ra-fala--fecho" data-aos="fade-up" data-aos-delay="160">
            Meu pai apontou o chão. Roberto ensinou o corte. O fogo é meu.
          </blockquote>

          <div className="ra-hoje__acoes" data-aos="fade-up" data-aos-delay="220">
            <Link className="btn btn--pedra" href="/cardapio">
              Ver o cardápio
            </Link>
            <a
              className="btn btn--claro"
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reservar mesa
            </a>
          </div>
        </div>
      </section>

      <Rodape />
    </>
  );
}
