"use client";
import { useEffect, useState } from "react";
import { prochainMinuitParis } from "@/lib/calendar";
import { numeroAujourdhui } from "./useJour";

const deux = (n: number) => String(n).padStart(2, "0");

/** Compte à rebours jusqu'au prochain puzzle, puis invitation à recharger la page. */
export function Decompte({ numero }: { numero: number }) {
  const [reste, setReste] = useState<number | null>(null);
  useEffect(() => {
    const actualiser = () => setReste(numeroAujourdhui() > numero ? 0 : prochainMinuitParis() - Date.now());
    actualiser();
    const t = setInterval(actualiser, 1000);
    return () => clearInterval(t);
  }, [numero]);

  if (reste === null) return null;
  if (reste <= 0)
    return (
      <button type="button" className="bouton bouton-plein" onClick={() => location.reload()}>
        Jouer le nouveau puzzle
      </button>
    );
  const s = Math.floor(reste / 1000);
  return (
    <p className="text-sm text-doux">
      Prochain puzzle dans{" "}
      <span role="timer" className="font-bold text-encre tabular-nums">
        {deux(Math.floor(s / 3600))}:{deux(Math.floor(s / 60) % 60)}:{deux(s % 60)}
      </span>
    </p>
  );
}
