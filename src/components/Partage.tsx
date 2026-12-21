"use client";
import { useState } from "react";

async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}

/** Boutons « Partager » (menu du téléphone, s'il existe) et « Copier ». */
export function Partage({ texte, nom, children }: { texte: string; nom: "résultat" | "bilan"; children?: React.ReactNode }) {
  const [copie, setCopie] = useState<"non" | "oui" | "echec">("non");
  const partageable = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const lancerCopie = async () => setCopie((await copier(texte)) ? "oui" : "echec");
  const partager = async () => {
    try {
      await navigator.share({ text: texte });
    } catch (e) {
      // Menu refermé par le joueur : rien à faire. Sinon, on copie à la place.
      if (!(e instanceof DOMException && e.name === "AbortError")) await lancerCopie();
    }
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {partageable && <button type="button" className="bouton bouton-plein" onClick={partager}>Partager mon {nom}</button>}
        <button type="button" className={`bouton ${partageable ? "" : "bouton-plein"}`} onClick={lancerCopie}>
          {copie === "oui" ? (nom === "bilan" ? "Bilan copié" : "Résultat copié") : partageable ? "Copier" : `Copier mon ${nom}`}
        </button>
        {children}
      </div>
      <p aria-live="polite" className="sr-only">{copie === "oui" && "Copié dans le presse-papiers"}</p>
      {copie === "echec" && (
        <label className="mt-3 block text-sm">
          La copie automatique est bloquée. Sélectionne ce texte :
          <textarea readOnly rows={Math.min(12, texte.split("\n").length)} value={texte} onFocus={(e) => e.target.select()} className="mt-1 w-full rounded-xl bg-creux p-3" />
        </label>
      )}
    </>
  );
}
