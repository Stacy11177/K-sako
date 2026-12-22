"use client";
import Link from "next/link";
import { useState } from "react";
import { urlDuSite } from "@/config";
import { journeeFinie, modeSuivant } from "@/lib/bilan";
import type { Statut } from "@/lib/compare";
import { modeParId } from "@/lib/modes";
import { nomNiveau, reglage } from "@/lib/niveaux";
import { texteResultat } from "@/lib/share";
import { lireJournee } from "@/lib/storage";
import type { ModeId } from "@/lib/types";
import { Bilan } from "./Bilan";
import { BoutonDon } from "./BoutonDon";
import { Decompte } from "./Decompte";
import type { Contexte, Reponse } from "./Partie";
import { Partage } from "./Partage";
import { ResumeStats } from "./ResumeStats";

type Props = {
  mode: ModeId; contexte: Contexte; gagne: boolean; essais: number; grille: Statut[][]; reponse: Reponse;
};

export function Resultat({ mode, contexte, gagne, essais, grille, reponse }: Props) {
  const [imageCassee, setImageCassee] = useState(false);
  const { niveau } = contexte;
  const { nom } = modeParId(mode);
  const { maxEssais } = reglage(mode, niveau);
  const [journee] = useState(() => (contexte.type === "quotidien" ? lireJournee(contexte.numero, niveau) : null));
  const suivant = journee && modeSuivant(journee, mode);
  const texte = texteResultat({
    nomMode: nom, nomNiveau: nomNiveau(niveau), gagne, essais, maxEssais, grille,
    numero: contexte.type === "illimite" ? undefined : contexte.numero,
    url: urlDuSite(contexte.type === "illimite" ? "/illimite/" : `/${mode}/`),
  });

  return (
    <section aria-label="Résultat" className="vignette lueur surgir p-5 sm:p-8">
      <div className="flex gap-4">
        {/* Jaquette : seulement après une bonne réponse, en petit, servie par AniList. */}
        {gagne && reponse.jaquette && !imageCassee && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={reponse.jaquette} alt={`Jaquette de ${reponse.titre}`} width={72} height={102} referrerPolicy="no-referrer" onError={() => setImageCassee(true)} className="h-25.5 w-18 shrink-0 rounded-xl object-cover" />
        )}
        <div className="min-w-0">
          <p className="mb-1 font-medium">
            {gagne ? (essais === 1 ? "Trouvé du premier coup !" : `Trouvé en ${essais} essais !`) : "Raté cette fois. C'était :"}
          </p>
          <h2 className="font-titre text-3xl leading-tight sm:text-5xl">{reponse.titre}</h2>
          <p className="mt-1 text-doux">{reponse.sousTitre}</p>
        </div>
      </div>

      <div className="mt-5">
        <Partage texte={texte} nom="résultat">
          {contexte.type === "illimite" && (
            <button type="button" className="bouton" onClick={contexte.suivante}>Partie suivante</button>
          )}
          {suivant && <Link href={`/${suivant.id}/`} className="bouton">Mode suivant&nbsp;: {suivant.nom}&nbsp;→</Link>}
        </Partage>
      </div>
      {contexte.type === "quotidien" && <div className="mt-4"><Decompte numero={contexte.numero} /></div>}
      {contexte.type === "quotidien" && journee && journeeFinie(journee) && <Bilan niveau={niveau} journee={journee} numero={contexte.numero} className="mt-5" />}

      {contexte.type === "quotidien" && <div className="mt-6"><ResumeStats niveau={niveau} mode={mode} aujourdhui={contexte.numero} /></div>}
      {gagne && <BoutonDon lieu="resultat" className="mt-6 border-t border-trait pt-5" />}
      {contexte.type === "archive" && <p className="mt-4 text-sm text-doux">Les archives ne comptent pas dans tes statistiques.</p>}
    </section>
  );
}
