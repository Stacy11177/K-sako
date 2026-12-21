"use client";
import { useId, useMemo, useRef, useState } from "react";
import { type Cherchable, chercher, indexer } from "@/lib/search";

type Props<T extends Cherchable> = {
  items: T[];
  exclus: ReadonlySet<string>;
  libelle: string;
  exemple: string;
  onChoisir: (item: T) => void;
};

export function Recherche<T extends Cherchable>({ items, exclus, libelle, exemple, onChoisir }: Props<T>) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const [texte, setTexte] = useState("");
  const [actif, setActif] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const index = useMemo(() => indexer(items), [items]);
  const resultats = useMemo(() => chercher(index, texte, exclus), [index, texte, exclus]);
  const visible = ouvert && texte.trim() !== "";

  const choisir = (item: T) => {
    setTexte("");
    setActif(0);
    setOuvert(false);
    onChoisir(item);
    champ.current?.focus();
  };

  const clavier = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") setOuvert(false);
    if (!visible || resultats.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const pas = e.key === "ArrowDown" ? 1 : -1;
      setActif((actif + pas + resultats.length) % resultats.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choisir(resultats[actif]);
    }
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block font-bold">{libelle}</label>
      <input
        ref={champ}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={visible}
        aria-controls={`${id}-liste`}
        aria-autocomplete="list"
        aria-activedescendant={visible && resultats[actif] ? `${id}-${actif}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        value={texte}
        placeholder={exemple}
        onChange={(e) => { setTexte(e.target.value); setActif(0); setOuvert(true); }}
        onFocus={() => setOuvert(true)}
        onBlur={() => setOuvert(false)}
        onKeyDown={clavier}
        className="h-13 w-full border-2 border-trait bg-papier px-4 text-lg placeholder:text-base placeholder:text-doux"
      />
      {visible && (
        <ul id={`${id}-liste`} role="listbox" aria-label="Suggestions" className="vignette absolute inset-x-0 top-full z-20 -mt-0.5 max-h-80 overflow-y-auto">
          {resultats.map((r, i) => (
            <li
              key={r.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === actif}
              // mousedown : empêche le champ de perdre le focus avant le clic.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choisir(r)}
              onMouseEnter={() => setActif(i)}
              className={`cursor-pointer px-4 py-2.5 ${i === actif ? "bg-kezako text-white" : ""}`}
            >
              <span className="block font-bold">{r.titre}</span>
              {r.detail && <span className="block truncate text-sm opacity-80">{r.detail}</span>}
            </li>
          ))}
          {resultats.length === 0 && (
            <li className="px-4 py-3 text-doux">Aucun résultat. Essaie un autre titre ou une abréviation.</li>
          )}
        </ul>
      )}
    </div>
  );
}
