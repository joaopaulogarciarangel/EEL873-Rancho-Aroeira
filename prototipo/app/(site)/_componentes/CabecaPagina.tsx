
export default function CabecaPagina({
  etiqueta,
  titulo,
  children,
}: {
  etiqueta: string;
  titulo: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="cabeca">
      <div className="cabeca__interna">
        <span className="t-label">{etiqueta}</span>
        <h1>{titulo}</h1>
        {children}
      </div>
    </header>
  );
}
