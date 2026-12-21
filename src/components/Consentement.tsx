"use client";
import { useSyncExternalStore } from "react";
import { config } from "@/config";
import { ecrireLocal, lireLocal } from "@/lib/storage";

type Choix = "accepte" | "refuse" | null;
const EVENEMENT = "kezako:consentement";

const abonner = (f: () => void) => {
  window.addEventListener(EVENEMENT, f);
  return () => window.removeEventListener(EVENEMENT, f);
};

export const useConsentement = () =>
  useSyncExternalStore<Choix | "inconnu">(abonner, () => lireLocal<Choix>("consentement", null), () => "inconnu");

/** Bannière prête à l'emploi, affichée seulement si `config.consentement` est activé. */
export function BandeauConsentement() {
  const choix = useConsentement();
  if (!config.consentement || choix !== null) return null;
  const choisir = (c: Choix) => {
    ecrireLocal("consentement", c);
    window.dispatchEvent(new Event(EVENEMENT));
  };
  return (
    <section aria-label="Cookies" className="sticky bottom-3 mx-3 rounded-3xl border border-trait bg-(--opaque) p-4 shadow-xl">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
        <p className="min-w-60 flex-1 text-sm">
          Kézako voudrait utiliser des cookies pour afficher des publicités. Le jeu fonctionne aussi si vous refusez.
        </p>
        {/* Refuser doit être aussi simple qu'accepter (recommandation de la CNIL). */}
        <button type="button" className="bouton" onClick={() => choisir("refuse")}>Refuser</button>
        <button type="button" className="bouton" onClick={() => choisir("accepte")}>Accepter</button>
      </div>
    </section>
  );
}
