import { config } from "../config.ts";
import { ecrireLocal, lireLocal } from "./storage.ts";

export const refuse = () => lireLocal("sans-mesure", false);
export const refuser = (valeur: boolean) => ecrireLocal("sans-mesure", valeur);

/** Le navigateur demande-t-il à ne pas être suivi ? */
const signalRefus = () =>
  navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/**
 * Compte une page vue ou un événement sur GoatCounter, sans cookie ni script tiers :
 * une simple image, demandée avec la page visitée et le site d'origine.
 */
export function compter(chemin: string, evenement = false): void {
  if (!config.compteur || location.origin !== config.origine || navigator.webdriver || signalRefus() || refuse()) return;
  const url = new URL(`https://${config.compteur}.goatcounter.com/count`);
  url.searchParams.set("p", chemin);
  if (evenement) url.searchParams.set("e", "true");
  else if (document.referrer && !document.referrer.startsWith(location.origin)) url.searchParams.set("r", document.referrer);
  url.searchParams.set("rnd", Math.random().toString(36).slice(2));
  const image = new Image();
  image.referrerPolicy = "no-referrer";
  image.src = url.href;
}
