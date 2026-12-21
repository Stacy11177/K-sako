import { Accueil } from "@/components/Accueil";
import { EmplacementPub } from "@/components/EmplacementPub";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Kézako : devine l'anime du jour",
  "Cinq jeux quotidiens en français pour deviner l'anime, le personnage ou le manga du jour : Classique, Personnage, Emoji, Citation et Manga. Gratuit et sans compte.",
  "/",
);

export default function Page() {
  return (
    <>
      <h1 className="font-titre text-3xl leading-tight sm:text-5xl">Devine l'anime du jour</h1>
      <p className="mt-2 max-w-prose text-lg text-doux">
        Cinq énigmes, renouvelées chaque nuit à minuit. Gratuit, sans compte, en français.
      </p>
      <Accueil />
      <EmplacementPub id="accueil" />
    </>
  );
}
