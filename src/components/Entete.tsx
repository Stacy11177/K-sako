"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MODES } from "@/lib/modes";
import { BoutonTheme } from "./BoutonTheme";
import { Logo } from "./Logo";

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
    <header className="mx-auto w-full max-w-5xl px-4 pt-4 lg:pt-5">
      <div className="lg:border lg:border-trait lg:bg-papier lg:flex lg:items-center lg:gap-4 lg:rounded-full lg:py-1.5 lg:pr-1.5 lg:pl-5">
        <div className="flex items-center justify-between lg:contents">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Logo />
            Kézako
          </Link>
          <div className="lg:order-last"><BoutonTheme /></div>
        </div>
        <nav aria-label="Modes de jeu" className="min-w-0 lg:ml-auto">
          <ul className="relative -mx-4 flex gap-1 overflow-x-auto px-4 py-3 [mask-image:linear-gradient(90deg,transparent,#000_1rem,#000_calc(100%-2.5rem),transparent)] [scrollbar-width:none] md:[mask-image:none] lg:mx-0 lg:p-0">
            {LIENS.map((l) => {
              const ici = chemin === l.href || `${chemin}/` === l.href;
              return (
                <li key={l.href}>
                  <Link
                    ref={ici ? actif : undefined}
                    href={l.href}
                    aria-current={ici ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-full border px-3.5 text-[0.9375rem] font-medium whitespace-nowrap ${
                      ici ? "border-trait bg-creux text-encre" : "border-transparent text-doux hover:text-encre"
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
