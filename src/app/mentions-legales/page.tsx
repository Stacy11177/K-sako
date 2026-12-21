import Link from "next/link";
import { PageTexte } from "@/components/PageTexte";
import { config } from "@/config";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees(
  "Mentions légales",
  "Éditeur, hébergeur et propriété intellectuelle du site Kézako.",
  "/mentions-legales/",
);

export default function Page() {
  const { nom, email } = config.editeur;
  return (
    <PageTexte titre="Mentions légales">
      <p>Dernière mise à jour : {config.derniereMiseAJourLegale}.</p>
      <h2>Éditeur</h2>
      {nom ? (
        <p>Le site {config.nom} est édité par {nom}{email && <> (<a href={`mailto:${email}`}>{email}</a>)</>}, responsable de la publication.</p>
      ) : (
        <p>
          Le site {config.nom} est édité à titre non professionnel par un particulier, qui a choisi de rester anonyme
          comme le permet l'article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie
          numérique. L'hébergeur ci-dessous dispose des informations de son compte.
        </p>
      )}
      <p>Pour nous joindre : <Link href="/contact/">page de contact</Link>.</p>
      <h2>Hébergeur</h2>
      <p>GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Site : <a href="https://github.com">github.com</a>.</p>
      <h2>Propriété intellectuelle</h2>
      <p>
        {config.nom} est un site de fans indépendant. Il n'est affilié à aucun studio, éditeur, diffuseur ou auteur,
        ni approuvé par eux. Les titres, personnages, citations et jaquettes mentionnés appartiennent à leurs ayants
        droit respectifs.
      </p>
      <p>
        Les citations sont courtes et accompagnées du titre de l'œuvre et du nom du personnage, dans le cadre de
        l'exception de courte citation (article L. 122-5 du Code de la propriété intellectuelle).
      </p>
      <p>
        Tout ayant droit peut demander le retrait d'un contenu depuis la <Link href="/contact/">page de contact</Link>.
      </p>
      <h2>Responsabilité</h2>
      <p>
        Les informations sur les œuvres sont fournies pour le jeu et peuvent contenir des erreurs. Le site peut être
        interrompu ou modifié à tout moment.
      </p>
    </PageTexte>
  );
}
