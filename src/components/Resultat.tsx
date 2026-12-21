"use client";
import { useState } from "react";
import { urlDuSite } from "@/config";
import type { Statut } from "@/lib/compare";
import { modeParId } from "@/lib/modes";
import { texteResultat } from "@/lib/share";
import type { ModeId } from "@/lib/types";
import { Decompte } from "./Decompte";
import type { Contexte, Reponse } from "./Partie";
import { ResumeStats } from "./ResumeStats";

type Props = {
  mode: ModeId; contexte: Contexte; gagne: boolean; essais: number; grille: Statut[][]; reponse: Reponse;
};

async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}

export function Resultat({ mode, contexte, gagne, essais, grille, reponse }: Props) {
  const [copie, setCopie] = useState<"non" | "oui" | "echec">("non");
  const [imageCassee, setImageCassee] = useState(false);
  const { nom, maxEssais } = modeParId(mode);
  const texte = texteResultat({
    nomMode: nom, gagne, essais, maxEssais, grille,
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

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className="bouton bouton-plein" onClick={async () => setCopie((await copier(texte)) ? "oui" : "echec")}>
          {copie === "oui" ? "Résultat copié" : "Copier mon résultat"}
        </button>
        {contexte.type === "illimite" && (
          <button type="button" className="bouton" onClick={contexte.suivante}>Partie suivante</button>
        )}
        {contexte.type === "quotidien" && <Decompte numero={contexte.numero} />}
      </div>
      <p aria-live="polite" className="sr-only">{copie === "oui" && "Résultat copié dans le presse-papiers"}</p>
      {copie === "echec" && (
        <label className="mt-3 block text-sm">
          La copie automatique est bloquée. Sélectionne ce texte :
          <textarea readOnly rows={Math.min(12, texte.split("\n").length)} value={texte} onFocus={(e) => e.target.select()} className="mt-1 w-full rounded-xl bg-creux p-3" />
        </label>
      )}

      {contexte.type === "quotidien" && <div className="mt-6"><ResumeStats mode={mode} aujourdhui={contexte.numero} /></div>}
      {contexte.type === "archive" && <p className="mt-4 text-sm text-doux">Les archives ne comptent pas dans tes statistiques.</p>}
    </section>
  );
}
