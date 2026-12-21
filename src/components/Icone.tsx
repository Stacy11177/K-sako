import type { ModeId } from "@/lib/types";

const DESSINS: Record<ModeId, React.ReactNode> = {
  classique: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14.5 17l2 2 4-4.5" />,
  personnage: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.6-3.6 3.6-5.5 7.500-5.500s6.900 1.900 7.500 5.500" />,
  emoji: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.500 14.200c1.800 2.300 5.200 2.300 7 0M9 9.500v.01M15 9.500v.01" />,
  citation: <path d="M20 5H4v11h4v4l5-4h7zM10.500 8.500l-2 2 2 2M15.500 8.500l-2 2 2 2" />,
  manga: <path d="M12 6.500C10 4.800 7 4.500 3.500 4.500v13.500c3.500 0 6.500.3 8.500 2 2-1.700 5-2 8.500-2V4.500C17 4.500 14 4.800 12 6.500ZM12 6.500V20" />,
};

/** Icône du mode dans sa pastille lumineuse. */
export function Icone({ mode, className = "size-11" }: { mode: ModeId; className?: string }) {
  return (
    <span className={`pastille shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="size-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {DESSINS[mode]}
      </svg>
    </span>
  );
}
