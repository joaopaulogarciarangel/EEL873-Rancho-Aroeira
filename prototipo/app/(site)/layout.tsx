import './rancho.css';
import Revelar from './_componentes/Revelar';

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="rancho">
      {children}
      <Revelar />
    </div>
  );
}
