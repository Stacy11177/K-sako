import "@fontsource-variable/geist/wght.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Audience } from "@/components/Audience";
import { BandeauConsentement } from "@/components/Consentement";
import { Entete } from "@/components/Entete";
import { PiedDePage } from "@/components/PiedDePage";
import { config } from "@/config";

export const metadata: Metadata = {
  metadataBase: new URL(config.origine),
  title: config.nom,
  applicationName: config.nom,
  appleWebApp: { capable: true, title: config.nom, statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#07070d",
  width: "device-width",
  initialScale: 1,
};

// Sombre par défaut, sauf choix contraire. Appliqué avant l'affichage pour éviter un flash clair.
const themeInitial = `try{var t=JSON.parse(localStorage.getItem("kezako:v1:theme"))}catch(e){}
if(t!=="clair")document.documentElement.classList.add("dark")`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitial }} />
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-papier focus:p-3">
          Aller au contenu
        </a>
        <Entete />
        <main id="contenu" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-6 sm:pt-6">{children}</main>
        <PiedDePage />
        <Audience />
        <BandeauConsentement />
      </body>
    </html>
  );
}
