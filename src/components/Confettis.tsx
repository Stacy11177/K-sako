"use client";
import { useEffect, useState } from "react";

const COULEURS = ["#8b5cf6", "#3b82f6", "#22d3ee", "#f472b6", "#ffd34d", "#10b981"];
const DUREE = 3200;
const entre = (min: number, max: number) => min + Math.random() * (max - min);

/** Courte pluie de confettis ; masquée par la CSS si les animations sont réduites. */
export function Confettis() {
  const [visible, setVisible] = useState(true);
  const [pieces] = useState(() => Array.from({ length: 60 }, (_, i) => ({
    left: `${entre(0, 100)}%`,
    background: COULEURS[i % COULEURS.length],
    animationDelay: `${entre(0, 0.7)}s`,
    animationDuration: `${entre(1.6, 2.4)}s`,
    "--derive": `${entre(-5, 5)}rem`,
    "--tour": `${entre(-720, 720)}deg`,
  })));
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), DUREE);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  return (
    <div aria-hidden="true" className="confettis">
      {pieces.map((style, i) => <i key={i} style={style as React.CSSProperties} />)}
    </div>
  );
}
