import { Illimite } from "@/components/Illimite";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Mode Illimité",
  "Devine des animés, personnages et mangas au hasard, sans limite et sans attendre le lendemain. Cinq modes de jeu au choix.",
  "/illimite/",
);

export default function Page() {
  return (
    <>
      <h1 className="font-titre degrade w-fit pt-2 text-4xl sm:text-6xl">Illimité</h1>
      <p className="mt-1 text-lg text-doux">Des parties au hasard, autant que tu veux. Elles ne comptent pas dans tes statistiques.</p>
      <Illimite />
    </>
  );
}
