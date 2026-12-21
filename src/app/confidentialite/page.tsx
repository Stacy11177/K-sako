import Link from "next/link";
import { PageTexte } from "@/components/PageTexte";
import { config } from "@/config";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Politique de confidentialité",
  "Kézako n'utilise ni compte, ni cookie, ni outil de mesure d'audience. Tes statistiques restent sur ton appareil.",
  "/confidentialite/",
);

export default function Page() {
  return (
    <PageTexte titre="Politique de confidentialité">
      <p>Dernière mise à jour : {config.derniereMiseAJourLegale}.</p>
      <p>
        <strong>En bref :</strong> pas de compte, pas de cookie, pas de mesure d'audience, pas de publicité. Nous ne
        recevons aucune donnée sur toi.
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
      <h2>Publicité et cookies</h2>
      <p>
        Le site n'affiche pas de publicité aujourd'hui. Si cela change, cette page sera mise à jour et aucun cookie
        publicitaire ne sera déposé sans ton accord.
      </p>
      <h2>Tes droits</h2>
      <p>
        Le RGPD te donne un droit d'accès, de rectification et d'effacement de tes données. Comme nous n'en détenons
        aucune, tout se passe sur ton appareil. Pour toute question, utilise la <Link href="/contact/">page de contact</Link>.
        Tu peux aussi t'adresser à la <a href="https://www.cnil.fr">CNIL</a>.
      </p>
    </PageTexte>
  );
}
