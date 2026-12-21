"use client";
import { useId, useMemo, useRef, useState } from "react";
import { type Cherchable, chercher, indexer } from "@/lib/search";

type Props<T extends Cherchable> = {
  items: T[];
  /** Montrées quand le champ est vide. */
  propositions?: T[];
  exclus: ReadonlySet<string>;
  libelle: string;
  exemple: string;
  onChoisir: (item: T) => void;
};

export function Recherche<T extends Cherchable>({ items, propositions, exclus, libelle, exemple, onChoisir }: Props<T>) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const bloc = useRef<HTMLDivElement>(null);
  const [texte, setTexte] = useState("");
  // Champ vide : aucune ligne choisie d'office, pour ne rien valider par erreur.
  const auRepos = propositions ? -1 : 0;
  const [actif, setActif] = useState(auRepos);
  const [ouvert, setOuvert] = useState(false);
  const index = useMemo(() => indexer(items), [items]);
  const resultats = useMemo(() => (texte.trim() || !propositions ? chercher(index, texte, exclus) : propositions.filter((x) => !exclus.has(x.id))), [index, texte, exclus, propositions]);
  const visible = ouvert && (texte.trim() !== "" || !!propositions);

  const choisir = (item: T) => {
    setTexte("");
    setActif(auRepos);
    setOuvert(false);
    onChoisir(item);
    // Au doigt, on referme le clavier pour laisser voir les cases se retourner.
    if (matchMedia("(pointer: coarse)").matches) champ.current?.blur();
    else champ.current?.focus();
  };

  // Au doigt, le clavier cache le bas de l'écran : on remonte le champ pour laisser voir la liste.
  const ouvrir = () => {
    setOuvert(true);
    if (!matchMedia("(pointer: coarse)").matches) return;
    setTimeout(() => bloc.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 250);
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
      if (resultats[actif]) choisir(resultats[actif]);
    }
  };

  return (
    <div ref={bloc} className="relative scroll-mt-3">
      <label htmlFor={id} className="mb-2 block font-medium">{libelle}</label>
      <div className="invite flex items-center gap-1 pr-2 pl-4">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-doux" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" />
      </svg>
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
        onChange={(e) => { setTexte(e.target.value); setActif(e.target.value.trim() ? 0 : auRepos); setOuvert(true); }}
        onFocus={ouvrir}
        onClick={() => setOuvert(true)}
        onBlur={() => setOuvert(false)}
        onKeyDown={clavier}
        className="h-15 min-w-0 flex-1 bg-transparent px-2 text-lg outline-none! placeholder:text-base placeholder:text-doux"
      />
      <button
        type="button"
        aria-label="Valider la première suggestion"
        disabled={!visible || !resultats[actif]}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => resultats[actif] && choisir(resultats[actif])}
        className="pastille size-11 shrink-0 cursor-pointer disabled:cursor-default"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
      </div>
      {visible && (
        <ul id={`${id}-liste`} role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(20rem,45dvh)] overflow-y-auto overscroll-contain rounded-2xl border border-trait bg-(--opaque) p-1.5 shadow-[0_20px_60px_rgb(0_0_0/0.35)]">
          {resultats.map((r, i) => (
            <li
              key={r.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === actif}
              // mousedown : empêche le champ de perdre le focus avant le clic.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choisir(r)}
              // Pas onMouseEnter : une souris immobile sous la liste changerait le choix validé par Entrée.
              onMouseMove={() => i !== actif && setActif(i)}
              className={`cursor-pointer rounded-xl px-3.5 py-2.5 ${i === actif ? "bg-creux" : ""}`}
            >
              <span className="block font-medium">{r.titre}</span>
              {r.detail && <span className="block truncate text-sm text-doux">{r.detail}</span>}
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
