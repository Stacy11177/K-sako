import Link from "next/link";
import { RefusAudience } from "@/components/Audience";
import { PageTexte } from "@/components/PageTexte";
import { config } from "@/config";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Politique de confidentialité",
  "Kézako n'utilise ni compte, ni cookie. Tes statistiques restent sur ton appareil.",
  "/confidentialite/",
);

export default function Page() {
  return (
    <PageTexte titre="Politique de confidentialité">
      <p>Dernière mise à jour : {config.derniereMiseAJourLegale}.</p>
      <p>
        <strong>En bref :</strong> pas de compte, pas de cookie, pas de publicité.{" "}
        {config.compteur ? "Les visites sont comptées de façon anonyme." : "Nous ne recevons aucune donnée sur toi."}
      </p>
      <h2>Ce qui est enregistré sur ton appareil</h2>
      <p>Le site garde dans le stockage local de ton navigateur :</p>
      <ul>
        <li>tes parties et tes essais ;</li>
        <li>tes statistiques et tes séries ;</li>
        <li>ton choix de mode clair ou sombre.</li>
      </ul>
      <p>
        Ces informations servent uniquement au fonctionnement du jeu et ne nous sont jamais envoyées. Tu peux les
        effacer depuis la page <Link href="/statistiques/">Statistiques</Link> ou les réglages de ton navigateur.
      </p>
      <h2>Ce que voient les services techniques</h2>
      <ul>
        <li>
          <strong>GitHub Pages</strong>, l'hébergeur, reçoit ton adresse IP pour t'envoyer les pages et la conserve à
          des fins de sécurité. Voir la{" "}
          <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement">déclaration de confidentialité de GitHub</a>.
        </li>
        <li>
          <strong>AniList</strong> : quand une jaquette s'affiche après une bonne réponse, ton navigateur la télécharge
          depuis ses serveurs, qui reçoivent alors ton adresse IP. L'adresse de la page visitée n'est pas transmise.
          Voir les <a href="https://anilist.co/terms">conditions d'AniList</a>.
        </li>
      </ul>
      <p>Les polices de caractères sont hébergées avec le site : aucune requête n'est faite à Google.</p>
      {config.compteur && (
        <>
          <h2>Comptage des visites</h2>
          <p>
            Pour savoir combien de personnes jouent, le site signale à <a href="https://www.goatcounter.com/help/privacy">GoatCounter</a> les
            pages ouvertes, le site d'où tu viens et le mode et le niveau des parties terminées. Aucun cookie n'est déposé et tes réponses ne sont
            pas transmises. GoatCounter reçoit ton adresse IP avec la demande, comme tout serveur, et nous ne voyons que
            des totaux. Si ton navigateur demande à ne pas être suivi, rien n'est envoyé.
          </p>
          <RefusAudience />
        </>
      )}
      {config.don && (
        <>
          <h2>Dons</h2>
          <p>
            Le bouton de don ouvre un site extérieur, qui gère le paiement selon ses propres règles. Rien ne lui est
            envoyé tant que tu ne cliques pas, et Kézako ne voit jamais tes coordonnées bancaires.
          </p>
        </>
      )}
      <h2>Publicité et cookies</h2>
      <p>
        Le site n'affiche pas de publicité aujourd'hui. Si cela change, cette page sera mise à jour et aucun cookie
        publicitaire ne sera déposé sans ton accord.
      </p>
      <h2>Tes droits</h2>
      <p>
        Le RGPD te donne un droit d'accès, de rectification et d'effacement de tes données. Nous n'en détenons
        aucune qui permette de t'identifier : tes parties restent sur ton appareil. Pour toute question, utilise la <Link href="/contact/">page de contact</Link>.
        Tu peux aussi t'adresser à la <a href="https://www.cnil.fr">CNIL</a>.
      </p>
    </PageTexte>
  );
}
