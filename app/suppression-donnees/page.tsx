import type { Metadata } from "next";
import { PageLegale, CONTACT_LEGAL as C } from "../components/PageLegale";

export const metadata: Metadata = {
  title: "Suppression des données — CaissePlus",
  description: "Comment demander la suppression de vos données CaissePlus, y compris celles issues de Facebook et Instagram.",
};

export default function SuppressionDonnees() {
  return (
    <PageLegale titre="Suppression des données" maj="9 décembre 2026">
      <p>
        Vous pouvez à tout moment demander la suppression des données que CaissePlus détient sur vous, y compris
        celles reçues de Facebook, Instagram, LinkedIn, TikTok ou YouTube.
      </p>

      <h2>Retirer l&apos;accès d&apos;un réseau social</h2>
      <ol>
        <li>Dans CaissePlus, ouvrez <strong>Marketing réseaux → Comptes</strong> et cliquez sur <strong>Déconnecter</strong> : les jetons d&apos;accès sont supprimés immédiatement.</li>
        <li>
          Côté Facebook / Instagram, vous pouvez aussi retirer l&apos;application : <strong>Paramètres et
          confidentialité → Paramètres → Intégrations professionnelles</strong> (ou « Applications et sites web »),
          sélectionnez CaissePlus puis <strong>Supprimer</strong>.
        </li>
      </ol>

      <h2>Supprimer toutes vos données</h2>
      <p>
        Envoyez un e-mail à <a href={`mailto:${C}?subject=Suppression%20de%20mes%20donn%C3%A9es`}>{C}</a> avec
        l&apos;objet « Suppression de mes données », en indiquant l&apos;adresse e-mail de votre compte (et, si
        concerné, le nom de la Page Facebook ou du compte Instagram connecté).
      </p>
      <p>
        Nous confirmons la réception sous 72 heures et supprimons les données sous <strong>30 jours</strong> au
        plus tard : profil, jetons d&apos;accès, statistiques et contenus importés des réseaux sociaux. Seules les
        pièces que la loi nous oblige à conserver (factures, données de caisse : 10 ans) sont conservées, archivées
        et isolées.
      </p>

      <h2>Vous êtes client d&apos;un commerce</h2>
      <p>
        Si vous avez commandé dans un commerce utilisant CaissePlus, vous pouvez supprimer votre compte depuis
        votre espace client, vous adresser au commerce, ou nous écrire à la même adresse : nous transmettrons et
        traiterons la demande avec lui.
      </p>

      <p>Plus de détails dans notre <a href="/confidentialite">politique de confidentialité</a>.</p>
    </PageLegale>
  );
}
