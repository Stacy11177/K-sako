import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/dela-gothic-one/latin-ext-400.css";
import "@fontsource/zen-kaku-gothic-new/latin-400.css";
import "@fontsource/zen-kaku-gothic-new/latin-700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { BandeauConsentement } from "@/components/Consentement";
import { Entete } from "@/components/Entete";
import { PiedDePage } from "@/components/PiedDePage";
import { config } from "@/config";

export const metadata: Metadata = {
  metadataBase: new URL(config.origine),
  title: config.nom,
  applicationName: config.nom,
};

export const viewport: Viewport = { themeColor: "#e60020", width: "device-width", initialScale: 1 };

// Appliqué avant l'affichage pour éviter un flash clair en mode sombre.
const themeInitial = `try{var t=JSON.parse(localStorage.getItem("kezako:v1:theme"))}catch(e){}
if(t==="sombre"||(t!=="clair"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitial }} />
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-papier focus:p-3">
          Aller au contenu
        </a>
        <Entete />
        <main id="contenu" className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <PiedDePage />
        <BandeauConsentement />
      </body>
    </html>
  );
}
