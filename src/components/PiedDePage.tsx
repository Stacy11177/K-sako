import Link from "next/link";
import { BoutonDon } from "./BoutonDon";
import { EmplacementPub } from "./EmplacementPub";

const LIENS = [
  ["/a-propos/", "À propos"],
  ["/contact/", "Contact"],
  ["/mentions-legales/", "Mentions légales"],
  ["/confidentialite/", "Confidentialité"],
];

export function PiedDePage() {
  return (
    <footer className="mt-12 border-t border-trait">
      <div className="mx-auto max-w-5xl px-4 py-6 text-sm">
        <EmplacementPub id="pied" />
        <BoutonDon lieu="pied" className="mb-6" />
        <ul className="-mx-2 grid grid-cols-2 font-semibold sm:flex">
          {LIENS.map(([href, nom]) => (
            <li key={href}><Link href={href} className="block px-2 py-2 hover:underline">{nom}</Link></li>
          ))}
        </ul>
        <p className="mt-3 max-w-prose text-doux">
          Kézako est un site de fans, non affilié aux studios, éditeurs et auteurs cités. Les œuvres, titres,
          personnages et visuels appartiennent à leurs ayants droit.
        </p>
      </div>
    </footer>
  );
}
