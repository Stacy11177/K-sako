import { PageTexte } from "@/components/PageTexte";
import { config } from "@/config";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Contact",
  "Signaler une erreur, proposer un anime ou demander le retrait d'un contenu sur Kézako.",
  "/contact/",
);

export default function Page() {
  const { email } = config.editeur;
  return (
    <PageTexte titre="Contact">
      <p>Une erreur dans une fiche, un anime à ajouter, un bug ? Écris-nous.</p>
      <ul>
        {email && <li>Par e-mail : <a href={`mailto:${email}`}>{email}</a></li>}
        <li>
          Sur GitHub : <a href={`${config.depot}/issues/new`}>ouvrir un ticket</a> (compte GitHub nécessaire, message public)
        </li>
      </ul>
      <h2>Pour nous aider à corriger vite</h2>
      <p>Indique le mode de jeu, le numéro du puzzle et ce qui te semble faux.</p>
      <h2>Ayants droit</h2>
      <p>
        Si un contenu porte atteinte à vos droits, indiquez l'œuvre et la page concernées. Le contenu sera retiré
        après vérification de votre demande.
      </p>
    </PageTexte>
  );
}
