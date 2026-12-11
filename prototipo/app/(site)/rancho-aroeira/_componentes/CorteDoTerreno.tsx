const PERFIL =
  '0,230 140,226 270,218 330,180 420,144 500,140 580,172 650,214 780,224 900,228';

export default function CorteDoTerreno() {
  return (
    <figure className="corte-terreno" data-aos="fade-up" data-aos-delay="80">
      <svg
        viewBox="0 0 900 300"
        role="img"
        aria-labelledby="corte-titulo corte-desc"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id="corte-titulo">Corte do terreno do Rancho Aroeira</title>
        <desc id="corte-desc">
          Desenho em corte da faixa de terra na BR 356. O chão é baixo nas duas pontas e
          sobe num morrinho no meio. Quando a chuva alaga a região, a água cobre as pontas
          e para abaixo do morrinho, onde o Rancho Aroeira foi construído.
        </desc>

        <defs>

          <pattern
            id="hachura-agua"
            width="10"
            height="10"
            patternTransform="rotate(45)"
            patternUnits="userSpaceOnUse"
          >
            <rect className="corte-terreno__lamina" width="10" height="10" />
            <line x1="0" y1="0" x2="0" y2="10" strokeWidth="2.6" />
          </pattern>

          <linearGradient id="terra" x1="0" y1="0" x2="0" y2="1">
            <stop className="corte-terreno__terra-topo" offset="0" />
            <stop className="corte-terreno__terra-pe" offset="1" />
          </linearGradient>
        </defs>

        <g className="corte-terreno__agua">
          <path className="corte-terreno__poca" d="M0,208 L286,208 L270,218 L140,226 L0,230 Z" />
          <path className="corte-terreno__poca" d="M640,208 L900,208 L900,228 L780,224 L650,214 Z" />
          <line className="corte-terreno__nivel" x1="0" y1="208" x2="900" y2="208" />
        </g>

        <polygon className="corte-terreno__chao" points={`${PERFIL} 900,300 0,300`} />
        <polyline className="corte-terreno__linha" points={PERFIL} fill="none" />

        <g className="corte-terreno__casa" transform="translate(430 86)">
          <path className="corte-terreno__telhado" d="M-6,44 L30,16 L66,44 Z" />
          <rect className="corte-terreno__parede" x="4" y="44" width="52" height="20" />
          <line className="corte-terreno__poste" x1="30" y1="16" x2="30" y2="5" />
        </g>

        <g className="corte-terreno__cota">
          <line x1="512" y1="146" x2="512" y2="208" />
          <path d="M507,151 L512,144 L517,151" />
          <path d="M507,203 L512,210 L517,203" />
          <line className="corte-terreno__chamada" x1="536" y1="126" x2="514" y2="148" />
        </g>
        <text className="corte-terreno__rot corte-terreno__rot--cota" x="544" y="122">
          <tspan x="544">O PALMO</tspan>
          <tspan x="544" dy="1.15em">A MAIS</tspan>
        </text>

        <text className="corte-terreno__rot corte-terreno__rot--casa" x="460" y="66">
          O RANCHO
        </text>
        <text className="corte-terreno__rot corte-terreno__rot--nivel" x="12" y="199">
          ATÉ ONDE A ÁGUA SOBE
        </text>
      </svg>

      <figcaption className="corte-terreno__legenda">
        O terreno em corte, com o desnível exagerado para caber no desenho. As pontas
        alagam, o meio não — é a única razão pela qual a casa está exatamente aqui, e não
        duzentos metros adiante.
      </figcaption>
    </figure>
  );
}
