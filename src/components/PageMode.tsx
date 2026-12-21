import { modeParId } from "@/lib/modes";
import type { ModeId } from "@/lib/types";
import { Regles } from "./Regles";
import { Icone } from "./Icone";
import { ChoixNiveau } from "./ChoixNiveau";
import { Quotidien } from "./Quotidien";

export function PageMode({ mode }: { mode: ModeId }) {
  const { nom, accroche } = modeParId(mode);
  return (
    <div data-mode={mode} className="mx-auto max-w-4xl">
      <header className="vignette lueur mb-4 p-4 sm:p-7">
        <div className="flex items-center gap-4">
          <Icone mode={mode} className="size-13 sm:size-16" />
          <div>
            <h1 className="font-titre text-3xl leading-tight sm:text-5xl">{nom}</h1>
            <p className="text-doux sm:text-lg">{accroche}</p>
          </div>
        </div>
        <details className="mt-3 sm:mt-4">
          <summary className="bouton w-fit list-none text-sm [&::-webkit-details-marker]:hidden">Comment jouer</summary>
          <Regles mode={mode} />
        </details>
      </header>
      <ChoixNiveau className="mb-4" />
      <Quotidien mode={mode} />
    </div>
  );
}
