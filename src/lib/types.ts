export type ModeId = "classique" | "personnage" | "emoji" | "citation" | "manga";

export type Niveau = "facile" | "moyen" | "difficile";

export type Anime = {
  id: string;
  titre: string;
  alias: string[];
  annee: number;
  studios: string[];
  genres: string[];
  public: string;
  source: string;
  cadre: string[];
  /** Épisodes de la première série ; null = toujours en cours de diffusion. */
  episodes: number | null;
  film?: boolean;
  /** 4 emojis, du plus vague au plus évident. Vide si pas encore rédigés. */
  emojis: string[];
  /** Personnage principal, donné en indice. */
  heros: string;
  jaquette?: string;
};

export type Personnage = {
  id: string;
  nom: string;
  alias: string[];
  genre: string;
  cheveux: string[];
  role: string;
  /** Identifiant de l'anime d'origine. */
  anime: string;
  animeTitre: string;
  affiliation: string[];
  /** Année de la première apparition, toutes œuvres confondues. */
  annee: number;
};

export type Manga = {
  id: string;
  titre: string;
  alias: string[];
  auteurs: string[];
  magazine: string;
  annee: number;
  /** Nombre de tomes ; null = série en cours ou en pause. */
  tomes: number | null;
  statut: string;
  jaquette?: string;
};

export type Citation = {
  id: string;
  anime: string;
  texte: string;
  personnage: string;
};

export type Calendrier = {
  /** Date (heure de Paris) du puzzle n° 1, au format AAAA-MM-JJ. */
  debut: string;
  /** Niveau moyen. */
  modes: Record<ModeId, string[]>;
  facile: Record<ModeId, string[]>;
  difficile: Record<ModeId, string[]>;
};
