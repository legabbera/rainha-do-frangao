import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces"
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono"
});

export const metadata: Metadata = {
  title: "Rainha do Frangão — Gestão, Delivery & WhatsApp IA",
  description:
    "App Web completo para gestão de pedidos, cardápio com imagens, pagamentos Pix/Gateway, entregas com painel do entregador e atendimento automatizado via WhatsApp com IA.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${fraunces.variable} ${mono.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">
        <div className="flex-1">{children}</div>
        <footer className="w-full border-t border-black/10 bg-[#1B1310] text-center text-xs text-white/70 py-[10px] px-0">
          Desenvolvido por:{" "}
          <a
            href="https://intelligence-ia.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-white/90 underline-offset-4 transition hover:text-[#FACC15] hover:underline"
          >
            © 2026 intelligencIA. Todos os direitos reservados.
          </a>
        </footer>
      </body>
    </html>
  );
}
