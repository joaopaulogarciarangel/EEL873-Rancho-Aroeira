


function Foliolo({ x, y, ang, comp }: { x: number; y: number; ang: number; comp: number }) {
  const c = comp;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <path
        d={`M0 0 C ${c * 0.3} ${-c * 0.3}, ${c * 0.7} ${-c * 0.26}, ${c} 0
            C ${c * 0.7} ${c * 0.26}, ${c * 0.3} ${c * 0.3}, 0 0 Z`}
      />
      <path d={`M${c * 0.08} 0 L ${c * 0.86} 0`} opacity="0.5" />
    </g>
  );
}


function Ramo({ x, y, escala = 1, giro = 0 }: { x: number; y: number; escala?: number; giro?: number }) {
  const pares = [0, 1, 2, 3];
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
      <path d="M0 4 C 24 -2, 52 -6, 84 -6" />
      {pares.map((i) => {
        const t = i / (pares.length - 1);
        const px = 14 + t * 58;
        const py = 2 - t * 8;
        const comp = 26 - i * 2.4;
        return (
          <g key={i}>
            <Foliolo x={px} y={py} ang={-52 - i * 4} comp={comp} />
            <Foliolo x={px} y={py} ang={52 + i * 4} comp={comp} />
          </g>
        );
      })}
      <Foliolo x={84} y={-6} ang={-6} comp={28} />
    </g>
  );
}


function Cacho({ x, y, escala = 1 }: { x: number; y: number; escala?: number }) {
  const bagas: [number, number, number][] = [
    [0, 0, 3.4], [8, 6, 3.8], [-6, 9, 3.2], [3, 14, 4],
    [12, 17, 3.4], [-3, 21, 3.6], [7, 26, 3.1], [16, 10, 2.9],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M0 -14 C 2 -8, -2 -3, 1 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {bagas.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} />
      ))}
    </g>
  );
}


function Brasa({ x, y, escala = 1 }: { x: number; y: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M0 15 C -10 5, -5 -3, 0 -13 C 5 -3, 10 5, 0 15Z" />
    </g>
  );
}

export default function MuralAroeira({ lado }: { lado: 'esq' | 'dir' }) {
  return (
    <div className={`mural mural--${lado}`} data-aos="mural" aria-hidden="true">
      <svg viewBox="0 0 460 700" fill="none" preserveAspectRatio="xMidYMid meet">
        <g
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mural__traco"
        >
          <Ramo x={2} y={92} escala={2.05} giro={-16} />
          <Ramo x={148} y={244} escala={1.6} giro={20} />
          <Ramo x={-24} y={382} escala={1.9} giro={4} />
          <Ramo x={136} y={528} escala={1.45} giro={-24} />
          <Ramo x={8} y={648} escala={1.75} giro={14} />
        </g>
        <g fill="currentColor" className="mural__cheio">
          <Cacho x={296} y={144} escala={1.9} />
          <Cacho x={104} y={296} escala={1.5} />
          <Cacho x={308} y={438} escala={1.7} />
          <Cacho x={86} y={584} escala={1.4} />
          <Brasa x={380} y={318} escala={2.2} />
          <Brasa x={196} y={468} escala={1.6} />
          <Brasa x={392} y={602} escala={1.9} />
          <Brasa x={338} y={58} escala={1.4} />
        </g>
      </svg>
    </div>
  );
}
