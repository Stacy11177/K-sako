import { Statistiques } from "@/components/Statistiques";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Statistiques",
  "Tes parties, ton taux de réussite, ta série en cours et ton record pour chaque mode de Kézako.",
  "/statistiques/",
);

export default function Page() {
  return (
    <>
      <h1 className="font-titre degrade w-fit pt-2 text-4xl sm:text-6xl">Statistiques</h1>
      <p className="mt-1 text-lg text-doux">Enregistrées uniquement sur cet appareil.</p>
      <Statistiques />
    </>
  );
}
