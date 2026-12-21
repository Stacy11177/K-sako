export function PageTexte({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <article className="prose-kezako max-w-prose">
      <h1 className="mb-5 font-titre text-3xl sm:text-4xl">{titre}</h1>
      {children}
    </article>
  );
}
