import Link from "next/link";
import { PageTexte } from "@/components/PageTexte";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "À propos",
  "Kézako, c'est quoi ? Des jeux quotidiens en français pour deviner animés, personnages et mangas, faits par et pour des fans.",
  "/a-propos/",
);

export default function Page() {
  return (
    <PageTexte titre="À propos">
      <p>
        Kézako propose chaque jour cinq énigmes sur les animés et les mangas. Tout le monde a les mêmes, et elles
        changent à minuit, heure de Paris.
      </p>
      <p>
        Tu peux répondre avec le titre français, japonais ou anglais, ou même une abréviation : « L'Attaque des Titans »,
        « Shingeki no Kyojin » et « SNK » mènent au même anime.
      </p>
      <h2>Installer Kézako sur ton téléphone</h2>
      <p>
        Sur iPhone, ouvre le site dans Safari, touche Partager puis « Sur l'écran d'accueil ». Sur Android, ouvre le menu
        de Chrome puis choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ». Une connexion reste nécessaire pour jouer.
      </p>
      <h2>D'où viennent les données ?</h2>
      <p>
        Les titres français, les emojis, les citations et une grande partie des fiches sont rédigés à la main.
        Des informations factuelles et les jaquettes peuvent venir de <a href="https://anilist.co">AniList</a>, et les magazines de <a href="https://kitsu.io">Kitsu</a>.
        Kézako n'est pas affilié à ces sites.
      </p>
      <p>Une erreur dans une fiche ? <Link href="/contact/">Signale-la</Link>, elle sera corrigée.</p>
      <h2>Respect des œuvres</h2>
      <p>
        Kézako est un site de fans, non affilié aux studios, éditeurs et auteurs cités. Les œuvres appartiennent à
        leurs ayants droit. Le site n'utilise ni capture d'épisode, ni musique, ni logo officiel. Les citations sont
        courtes et toujours attribuées à leur œuvre à la fin de la partie. Les jaquettes n'apparaissent qu'après une
        bonne réponse, en petit format.
      </p>
      <p>Pour découvrir ces œuvres, passe par les plateformes et les éditeurs officiels : c'est ce qui les fait vivre.</p>
    </PageTexte>
  );
}
