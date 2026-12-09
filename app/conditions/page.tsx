import type { Metadata } from "next";
import { PageLegale, CONTACT_LEGAL as C } from "../components/PageLegale";

export const metadata: Metadata = {
  title: "Conditions d'utilisation — CaissePlus",
  description: "Conditions générales d'utilisation du logiciel CaissePlus (caisse, borne, boutique en ligne, marketing réseaux sociaux).",
};

const mail = <a href={`mailto:${C}`}>{C}</a>;

export default function Conditions() {
  return (
    <PageLegale titre="Conditions d'utilisation" maj="9 décembre 2026">
      <p>
        Les présentes conditions régissent l&apos;utilisation de CaissePlus : le site caisseplus.fr, les espaces des
        boutiques (<em>&lt;boutique&gt;.caisseplus.fr</em> et domaines personnalisés), la caisse, les bornes de
        commande, la boutique en ligne, le module marketing et les applications CaissePlus (Pocket, Écrans,
        Caisse+Pay). En créant un compte ou en utilisant le service, vous les acceptez.
      </p>

      <h2>1. Éditeur</h2>
      <p>
        CaissePlus est une marque de la société <strong>UPSKILLZ</strong>, SASU au capital de 500 €, RCS
        Sarreguemines 911 215 085 (SIRET 911 215 085 00026). Contact : {mail}. Hébergement : Vercel Inc., 440 N
        Barranca Ave #4133, Covina, CA 91723, États-Unis.
      </p>

      <h2>2. Le service</h2>
      <p>
        CaissePlus est un logiciel en ligne (SaaS) destiné aux professionnels : encaissement, gestion des ventes et
        du stock, bornes et commandes en ligne, location, fidélité, comptabilité et trésorerie, création et
        publication de contenus sur les réseaux sociaux. Les fonctionnalités disponibles dépendent de la formule et
        des options souscrites.
      </p>

      <h2>3. Compte et accès</h2>
      <ul>
        <li>Le compte est réservé aux professionnels. Vous garantissez l&apos;exactitude des informations fournies.</li>
        <li>Vous êtes responsable de la confidentialité de vos identifiants et des accès que vous donnez à votre équipe.</li>
        <li>Prévenez-nous sans délai à {mail} en cas d&apos;utilisation non autorisée de votre compte.</li>
      </ul>

      <h2>4. Abonnement, prix et résiliation</h2>
      <ul>
        <li>Les prix sont indiqués en euros hors taxes sur caisseplus.fr ou dans votre devis.</li>
        <li>Les abonnements sont payables d&apos;avance, par carte ou prélèvement. Les options (par exemple le marketing réseaux sociaux) sont facturées en plus, au mois ou à l&apos;année.</li>
        <li>Les abonnements sont sans engagement et résiliables à tout moment ; la résiliation prend effet à la fin de la période en cours.</li>
        <li>Après la résiliation, vos données restent exportables pendant 30 jours, sous réserve des durées de conservation légales (données de caisse et pièces comptables).</li>
        <li>Tout retard de paiement entraîne des pénalités au taux légal et l&apos;indemnité forfaitaire de 40 € pour frais de recouvrement (art. L.441-10 du Code de commerce), et peut entraîner la suspension du service après relance.</li>
      </ul>

      <h2>5. Paiements encaissés par le commerçant</h2>
      <p>
        Les paiements de vos clients sont traités par des prestataires de paiement agréés (Stripe, SumUp, Laymoon,
        Monetico, selon votre choix), selon leurs propres conditions que vous acceptez auprès d&apos;eux. CaissePlus
        n&apos;est pas établissement de paiement et ne détient pas les fonds. Les frais de service CaissePlus
        éventuellement prélevés par commande sont indiqués dans votre espace.
      </p>

      <h2>6. Connexion aux réseaux sociaux</h2>
      <ul>
        <li>
          Vous pouvez connecter vos comptes Facebook, Instagram, LinkedIn, TikTok et YouTube via la procédure
          officielle de chaque plateforme. Vous devez être administrateur des pages et comptes connectés.
        </li>
        <li>
          Vous restez seul responsable des contenus publiés depuis CaissePlus, y compris ceux proposés par
          l&apos;intelligence artificielle et que vous validez ou programmez. Relisez-les avant publication.
        </li>
        <li>
          Vous vous engagez à respecter les conditions et règles de chaque plateforme (notamment les Conditions
          de Meta, les Conditions d&apos;utilisation de YouTube, les règles de TikTok et de LinkedIn).
        </li>
        <li>
          Vous pouvez déconnecter un compte à tout moment ; le traitement des données reçues est décrit dans notre{" "}
          <a href="/confidentialite">politique de confidentialité</a>.
        </li>
      </ul>

      <h2>7. Vos obligations</h2>
      <p>Vous vous engagez à ne pas :</p>
      <ul>
        <li>utiliser le service pour une activité illégale, frauduleuse ou trompeuse, ou pour publier des contenus illicites, haineux ou portant atteinte aux droits d&apos;autrui ;</li>
        <li>tenter d&apos;accéder aux données d&apos;une autre boutique, contourner les mesures de sécurité ou perturber le service ;</li>
        <li>revendre ou mettre le service à disposition de tiers sans accord écrit.</li>
      </ul>
      <p>
        Vous restez responsable du respect de vos obligations légales et fiscales (tenue de caisse, facturation,
        TVA, information de vos clients, RGPD pour les données de vos clients).
      </p>

      <h2>8. Vos données et contenus</h2>
      <p>
        Vous restez propriétaire de vos données (produits, ventes, clients) et de vos contenus. Vous nous accordez
        uniquement le droit de les héberger et de les traiter pour fournir le service. Pour les données de vos
        clients, UPSKILLZ agit comme sous-traitant au sens du RGPD.
      </p>

      <h2>9. Propriété intellectuelle</h2>
      <p>
        Le logiciel CaissePlus, ses interfaces, marques et contenus restent la propriété exclusive d&apos;UPSKILLZ.
        L&apos;abonnement vous confère un droit d&apos;utilisation personnel, non exclusif et non cessible, pendant sa
        durée. Les visuels et textes générés pour vous dans le module marketing peuvent être utilisés librement par
        vous.
      </p>

      <h2>10. Disponibilité et support</h2>
      <p>
        Nous mettons tout en œuvre pour que le service soit disponible en continu, sans pouvoir le garantir :
        maintenances, mises à jour ou pannes de prestataires tiers (hébergeur, réseaux sociaux, prestataires de
        paiement) peuvent l&apos;interrompre temporairement. Le support est joignable à {mail}.
      </p>

      <h2>11. Responsabilité</h2>
      <p>
        UPSKILLZ est tenue à une obligation de moyens. Sa responsabilité ne peut être engagée pour les dommages
        indirects (perte de chiffre d&apos;affaires, de données non sauvegardées, d&apos;image) ni pour les décisions des
        plateformes tierces (refus ou retrait d&apos;une publication, suspension d&apos;un compte). Elle est en tout état
        de cause limitée aux sommes payées par le client au cours des 12 derniers mois.
      </p>

      <h2>12. Suspension et résiliation par CaissePlus</h2>
      <p>
        En cas de manquement grave aux présentes conditions (fraude, impayé persistant, contenus illicites), nous
        pouvons suspendre ou résilier le compte, après mise en demeure restée sans effet sauf urgence.
      </p>

      <h2>13. Modification des conditions</h2>
      <p>
        Ces conditions peuvent évoluer. Les changements importants vous sont notifiés par e-mail au moins 30 jours
        avant leur entrée en vigueur ; vous pouvez résilier sans frais si vous les refusez.
      </p>

      <h2>14. Droit applicable et litiges</h2>
      <p>
        Les présentes conditions sont soumises au droit français. À défaut d&apos;accord amiable, tout litige sera
        porté devant les tribunaux compétents du ressort du siège d&apos;UPSKILLZ.
      </p>
    </PageLegale>
  );
}
