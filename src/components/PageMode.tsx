import { modeParId } from "@/lib/modes";
import type { ModeId } from "@/lib/types";
import { Quotidien } from "./Quotidien";

export function PageMode({ mode }: { mode: ModeId }) {
  const { nom, accroche, regles } = modeParId(mode);
  return (
    <>
      <h1 className="font-titre text-3xl sm:text-4xl">{nom}</h1>
      <p className="mt-1 text-lg text-doux">{accroche}</p>
      <Regles regles={regles} />
      <Quotidien mode={mode} />
    </>
  );
}

export function Regles({ regles }: { regles: string[] }) {
  return (
    <details className="my-4">
      <summary className="w-fit cursor-pointer py-2 font-bold underline underline-offset-4">Comment jouer</summary>
      <ul className="vignette mt-1 list-[square] space-y-2 py-3 pr-4 pl-8">
        {regles.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </details>
  );
}
