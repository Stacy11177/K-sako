import type { ModeId } from "./types.ts";

export type Mode = {
  id: ModeId;
  nom: string;
  accroche: string;
  description: string;
  /** Nombre d'essais maximum ; absent = illimité. */
  maxEssais?: number;
  regles: string[];
};

const COULEURS = "Vert : identique. Jaune : en partie juste ou proche. Rouge : faux.";
const FLECHES = "Les flèches ↑ ↓ indiquent si la réponse est plus grande (ou plus récente) ou plus petite.";

export const MODES: Mode[] = [
  {
    id: "classique",
    nom: "Classique",
    accroche: "Année, studio, genres… recoupe les indices.",
    description:
      "Devine l'anime du jour en comparant année, studio, genres, public, source, cadre et nombre d'épisodes. Un nouvel anime à trouver chaque jour, gratuitement.",
    regles: [
      "Propose un anime : chaque case te dit si tu brûles.",
      COULEURS,
      `Jaune aussi pour une année à 3 ans près ou un nombre d'épisodes à 20 % près. ${FLECHES}`,
      "Année et épisodes sont ceux de la première série diffusée, pas des suites. Les films ne sont pas dans le jeu.",
      "Deux indices : les emojis après 4 essais, le personnage principal après 7.",
    ],
  },
  {
    id: "personnage",
    nom: "Personnage",
    accroche: "Cheveux, rôle, affiliation : qui est-ce ?",
    description:
      "Devine le personnage d'anime du jour grâce à son genre, sa couleur de cheveux, son rôle, son anime d'origine, son affiliation et sa première apparition.",
    regles: [
      "Propose un personnage : les cases comparent ses caractéristiques à celles de la réponse.",
      COULEURS,
      `La première apparition est l'année où le personnage a été créé, souvent dans le manga d'origine. ${FLECHES}`,
      "La première lettre de son nom est disponible après 6 essais.",
    ],
  },
  {
    id: "emoji",
    nom: "Emoji",
    accroche: "Quatre emojis, six essais, un anime.",
    description:
      "Quatre emojis révélés un par un, six essais : retrouve l'anime du jour caché derrière les emojis.",
    maxEssais: 6,
    regles: [
      "Un seul emoji est visible au départ. Chaque erreur en révèle un autre, jusqu'à quatre.",
      "Tu as 6 essais pour trouver l'anime.",
    ],
  },
  {
    id: "citation",
    nom: "Citation",
    accroche: "Une réplique. À toi de la replacer.",
    description: "Une réplique courte et culte, six essais : retrouve l'anime du jour d'où vient la citation.",
    maxEssais: 6,
    regles: [
      "Lis la réplique et retrouve l'anime dont elle est tirée. Tu as 6 essais.",
      "Indices : l'année et le studio après 2 essais, le personnage qui parle après 4.",
      "Les répliques sont traduites par nos soins : la version doublée peut différer.",
    ],
  },
  {
    id: "manga",
    nom: "Manga",
    accroche: "Auteur, magazine, tomes : quel manga ?",
    description:
      "Devine le manga du jour grâce à son auteur, son magazine de prépublication, son année, son nombre de tomes et son statut.",
    regles: [
      "Propose un manga : les cases comparent auteur, magazine, année, nombre de tomes et statut.",
      COULEURS,
      `Le nombre de tomes est celui de l'édition japonaise d'origine ; une série en cours ou en pause n'a « pas de fin ». ${FLECHES}`,
      "La première lettre du titre est disponible après 6 essais.",
    ],
  },
];

export const modeParId = (id: ModeId) => MODES.find((m) => m.id === id)!;
export const estMode = (id: string | null): id is ModeId => MODES.some((m) => m.id === id);
