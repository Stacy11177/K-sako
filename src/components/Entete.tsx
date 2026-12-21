"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MODES } from "@/lib/modes";
import { BoutonTheme } from "./BoutonTheme";

const LIENS = [
  ...MODES.map((m) => ({ href: `/${m.id}/`, nom: m.nom })),
  { href: "/illimite/", nom: "Illimité" },
  { href: "/archives/", nom: "Archives" },
  { href: "/statistiques/", nom: "Stats" },
];

export function Entete() {
  const chemin = usePathname();
  const actif = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    // Sur mobile le menu défile : on garde la page active visible.
    const lien = actif.current;
    const menu = lien?.closest("ul");
    if (lien && menu) menu.scrollLeft = lien.offsetLeft - menu.clientWidth / 2 + lien.offsetWidth / 2;
  }, [chemin]);

  return (
    <header className="sur-rouge lignes-vitesse border-b-4 border-black text-white">
      <div className="mx-auto max-w-4xl px-4">
        <div className="flex items-center justify-between pt-4 pb-3">
          <Link href="/" className="font-titre text-4xl leading-none -skew-x-6 [text-shadow:3px_3px_0_#000] sm:text-5xl">
            Kézako<span aria-hidden="true">?</span>
          </Link>
          <BoutonTheme />
        </div>
        <nav aria-label="Modes de jeu">
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
            {LIENS.map((l) => {
              const ici = chemin === l.href || `${chemin}/` === l.href;
              return (
                <li key={l.href}>
                  <Link
                    ref={ici ? actif : undefined}
                    href={l.href}
                    aria-current={ici ? "page" : undefined}
                    className={`block px-3 py-2.5 font-bold whitespace-nowrap -outline-offset-4! ${
                      ici ? "bg-black" : "bg-kezako/70 hover:bg-black/40"
                    }`}
                  >
                    {l.nom}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
