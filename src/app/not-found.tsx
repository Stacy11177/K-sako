import Link from "next/link";

export const metadata = { title: "Page introuvable | Kézako" };

export default function NotFound() {
  return (
    <div className="vignette trame p-8 text-center">
      <h1 className="font-titre text-4xl">Kézako ?</h1>
      <p className="mt-2 mb-5 text-lg">Cette page n'existe pas ou a été déplacée.</p>
      <Link href="/" className="bouton bouton-plein">Revenir aux jeux</Link>
    </div>
  );
}
