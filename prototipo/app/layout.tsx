import type { Metadata } from "next";
import { Manrope, Montserrat, Poppins, Lora, Roboto_Condensed } from "next/font/google";
import "./globals.css";
import { URL_DO_SITE } from "@/lib/site";
import BarraPrototipo from "./_prototipo/BarraPrototipo";




const montserrat = Montserrat({
  variable: "--font-ui",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});
const manrope = Manrope({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const robotoCondensed = Roboto_Condensed({
  variable: "--font-cond",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  
  metadataBase: new URL(URL_DO_SITE),
  title: {
    default: "Rancho Aroeira — Churrasco na pedra na BR 356",
    template: "%s · Rancho Aroeira",
  },
  description:
    "Protótipo acadêmico (EEL873/UFRJ). Quiosque do churrasco na BR 356 km 174, perto da Curva de Grussaí. A carne chega selada na pedra a 350 °C e você termina no ponto. Almoço de sexta a domingo, 11h30 às 15h30.",
  keywords: [
    "churrasco na pedra",
    "churrascaria",
    "Curva de Grussaí",
    "São João da Barra",
    "BR 356",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Rancho Aroeira",
    title: "Rancho Aroeira — Churrasco na pedra",
    description:
      "A carne chega selada na pedra a 350 °C. Você termina no ponto. Almoço de sexta a domingo na BR 356 km 174.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable} ${montserrat.variable} ${poppins.variable} ${lora.variable} ${robotoCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<BarraPrototipo /></body>
    </html>
  );
}
