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
      <h1 className="font-titre degrade mx-auto pt-6 text-center text-5xl leading-none sm:pt-14 sm:text-8xl">Devine l'anime du jour</h1>
      <p className="mx-auto mt-3 max-w-prose text-center text-lg text-doux">
        Cinq énigmes, renouvelées chaque nuit à minuit. Gratuit, sans compte, en français.
      </p>
      <Accueil />
      <EmplacementPub id="accueil" />
    </>
  );
}
