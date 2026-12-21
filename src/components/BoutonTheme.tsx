"use client";
import { ecrireLocal } from "@/lib/storage";

export function BoutonTheme() {
  const basculer = () => {
    const sombre = document.documentElement.classList.toggle("dark");
    ecrireLocal("theme", sombre ? "sombre" : "clair");
  };
  return (
    <button
      type="button"
      onClick={basculer}
      aria-label="Changer entre mode clair et mode sombre"
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-trait bg-papier hover:border-lien"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path className="dark:hidden" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        <path className="hidden dark:block" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-1-6h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM3.5 4.9 4.9 3.5l2.8 2.8-1.4 1.4zm12.8 12.8 1.4-1.4 2.8 2.8-1.4 1.4zM3.5 19.1l2.8-2.8 1.4 1.4-2.8 2.8zM16.3 6.3l2.8-2.8 1.4 1.4-2.8 2.8z" />
      </svg>
    </button>
  );
}
