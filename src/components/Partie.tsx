"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Case, Statut } from "@/lib/compare";
import { compter } from "@/lib/audience";
import { reglage } from "@/lib/niveaux";
import type { Cherchable } from "@/lib/search";
import { enregistrerResultat } from "@/lib/stats";
import { clePartie, ecrireLocal, type EtatPartie, lirePartie, PARTIE_VIDE } from "@/lib/storage";
import type { ModeId, Niveau } from "@/lib/types";
import { Confettis } from "./Confettis";
import { Deductions } from "./Deductions";
import { EmplacementPub } from "./EmplacementPub";
import { DECALAGE, LigneCases } from "./LigneCases";
import { Recherche } from "./Recherche";
import { ReponseHier } from "./ReponseHier";
import { Resultat } from "./Resultat";

/** Où se joue la partie : seul le puzzle du jour compte dans les statistiques. */
export type Contexte =
  | { type: "quotidien" | "archive"; numero: number; niveau: Niveau }
  | { type: "illimite"; niveau: Niveau; suivante: () => void };

export type Reponse = { titre: string; sousTitre: string; jaquette?: string };

type Props<T extends Cherchable> = {
  mode: ModeId;
  contexte: Contexte;
  items: T[];
  bonneReponse: string;
  libelle: string;
  exemple?: string;
  /** Cases de comparaison ; absent pour les modes « trouvé ou raté ». */
  comparer?: (propose: T) => Case[];
  /** Contenu au-dessus du champ : emojis, citation, indices. */
  enTete?: (essais: number, fini: boolean) => React.ReactNode;
  reponse: Reponse;
  /** Niveau facile : titres connus, montrés sans rien taper. */
  propositions?: T[];
  /** Titre de la réponse d'un autre jour, pour afficher celle d'hier. */
  titreDuJour: (numero: number) => string;
};

const ESSAIS_AVANT_ABANDON = 8;

export function Partie<T extends Cherchable>(props: Props<T>) {
  const { mode, contexte, items, bonneReponse, libelle, exemple = "Titre ou abréviation…", comparer, enTete, reponse, titreDuJour, propositions } = props;
  const { niveau } = contexte;
  const { maxEssais } = reglage(mode, niveau);
  const numero = contexte.type === "illimite" ? null : contexte.numero;
  const [etat, setEtat] = useState<EtatPartie>(() => (numero === null ? PARTIE_VIDE : lirePartie(mode, numero, niveau)));
  // Dernier essai joué pendant cette visite : le seul à être animé.
  const [anime, setAnime] = useState<string | null>(null);
  const [resultatVisible, setResultatVisible] = useState(etat.fin !== null);
  // Nombre d'essais dont les cases sont retournées : le résumé ne doit pas les devancer.
  const [reveles, setReveles] = useState(etat.essais.length);
  const parId = useMemo(() => new Map(items.map((x) => [x.id, x])), [items]);
  const exclus = useMemo(() => new Set(etat.essais), [etat.essais]);
  const lignes = useMemo(
    () => etat.essais.flatMap((id) => {
      const item = parId.get(id);
      return item ? [{ item, cases: comparer?.(item) }] : [];
    }),
    // `comparer` ne dépend que de la réponse, fixe pour une partie donnée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [etat.essais, parId],
  );

  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  const minuterieReveles = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    clearTimeout(minuterie.current);
    clearTimeout(minuterieReveles.current);
  }, []);

  const mettreAJour = (suivant: EtatPartie, delai: number) => {
    setEtat(suivant);
    if (numero !== null) ecrireLocal(clePartie(mode, numero, niveau), suivant);
    if (!suivant.fin) return;
    compter(`partie-finie/${contexte.type}/${mode}/${niveau}`, true);
    if (contexte.type === "quotidien") enregistrerResultat(mode, contexte.numero, suivant.fin === "gagne", suivant.essais.length, niveau);
    minuterie.current = setTimeout(() => setResultatVisible(true), delai);
  };

  const proposer = (item: T) => {
    if (etat.fin || exclus.has(item.id)) return;
    const essais = [...etat.essais, item.id];
    const gagne = item.id === bonneReponse;
    setAnime(item.id);
    const delai = comparer ? 7 * DECALAGE + 500 : 300;
    clearTimeout(minuterieReveles.current);
    minuterieReveles.current = setTimeout(() => setReveles(essais.length), delai);
    mettreAJour(
      { essais, fin: gagne ? "gagne" : maxEssais && essais.length >= maxEssais ? "perdu" : null },
      delai,
    );
  };

  const grille: Statut[][] = lignes.map(({ item, cases }) =>
    cases ? cases.map((c) => c.statut) : [item.id === bonneReponse ? "vert" : "rouge"],
  );
  const n = etat.essais.length;
  const dernier = lignes.at(-1);

  return (
    <div className="space-y-5">
      {enTete?.(n, etat.fin !== null)}

      {!etat.fin && (
        <div>
          <Recherche propositions={propositions} items={items} exclus={exclus} libelle={libelle} exemple={exemple} onChoisir={proposer} />
          <div className="mt-2 flex min-h-11 items-center justify-between text-sm text-doux">
            <p>{maxEssais ? `Essai ${n + 1} sur ${maxEssais}` : n === 0 ? "Essais illimités" : `${n} essai${n > 1 ? "s" : ""}`}</p>
            {!maxEssais && n >= (niveau === "facile" ? 4 : ESSAIS_AVANT_ABANDON) && (
              <button type="button" className="cursor-pointer px-2 py-2 underline" onClick={() => mettreAJour({ ...etat, fin: "perdu" }, 0)}>
                Donner ma langue au chat
              </button>
            )}
          </div>
        </div>
      )}

      {comparer && niveau !== "difficile" && !etat.fin && <Deductions lignes={lignes.slice(0, reveles).flatMap((l) => (l.cases ? [l.cases] : []))} />}

      <p aria-live="polite" className="sr-only">
        {anime && dernier && (dernier.item.id === bonneReponse ? "Bonne réponse !" : `${dernier.item.titre} : ce n'est pas la réponse.`)}
      </p>

      {/* Seulement pour une victoire obtenue à l'instant, pas au rechargement. */}
      {resultatVisible && etat.fin === "gagne" && anime && <Confettis />}
      {resultatVisible && etat.fin && (
        <Resultat mode={mode} contexte={contexte} gagne={etat.fin === "gagne"} essais={n} grille={grille} reponse={reponse} />
      )}

      {lignes.length > 0 && (
        <ol className="space-y-3" reversed aria-label="Tes essais, du plus récent au plus ancien">
          {lignes.toReversed().map(({ item, cases }) =>
            cases ? (
              <LigneCases key={item.id} titre={item.titre} cases={cases} animer={anime === item.id} />
            ) : (
              <li
                key={item.id}
                className={`flex items-center gap-3 rounded-2xl px-5 py-3.5 font-medium ${item.id === bonneReponse ? "case-vert" : "case-rouge"} ${anime === item.id ? "case-retournee" : ""}`}
              >
                <span aria-hidden="true">{item.id === bonneReponse ? "✓" : "✕"}</span>
                {item.titre}
              </li>
            ),
          )}
        </ol>
      )}

      {contexte.type === "quotidien" && contexte.numero > 1 && (
        <ReponseHier niveau={niveau} mode={mode} numero={contexte.numero - 1} titre={titreDuJour(contexte.numero - 1)} />
      )}
      <EmplacementPub id="sous-jeu" />
    </div>
  );
}
