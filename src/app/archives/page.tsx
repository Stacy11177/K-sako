import { Suspense } from "react";
import { Archives } from "@/components/Archives";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Archives",
  "Rejoue tous les puzzles Kézako des jours passés : anime, personnage, emoji, citation et manga.",
  "/archives/",
);

export default function Page() {
  return (
    <>
      <h1 className="font-titre degrade w-fit pt-2 text-4xl sm:text-6xl">Archives</h1>
      <p className="mt-1 text-lg text-doux">Rejoue les jours passés. Ils ne changent ni ta série ni tes statistiques.</p>
      <Suspense fallback={<p className="vignette mt-5 p-6 text-doux">Chargement des archives…</p>}>
        <Archives />
      </Suspense>
    </>
  );
}
