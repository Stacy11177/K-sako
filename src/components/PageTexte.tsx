export function PageTexte({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <article className="prose-kezako max-w-prose">
      <h1 className="mb-5 font-titre degrade w-fit pt-2 text-4xl sm:text-6xl">{titre}</h1>
      {children}
    </article>
  );
}
