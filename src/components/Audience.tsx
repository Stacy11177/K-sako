"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { compter, refuse, refuser } from "@/lib/audience";

/** Compte chaque page ouverte, y compris en naviguant dans le site. */
export function Audience() {
  const chemin = usePathname();
  useEffect(() => compter(chemin), [chemin]);
  return null;
}

export function RefusAudience() {
  const [non, setNon] = useState<boolean | null>(null);
  useEffect(() => setNon(refuse()), []);
  return (
    <label className="mt-3 flex min-h-11 items-center gap-3">
      <input type="checkbox" className="size-5" checked={non ?? false} disabled={non === null} onChange={(e) => { refuser(e.target.checked); setNon(e.target.checked); }} />
      Ne pas compter mes visites sur cet appareil
    </label>
  );
}
