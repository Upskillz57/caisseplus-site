import type { Metadata } from "next";
import { PageLegale, CONTACT_LEGAL as C } from "../components/PageLegale";

export const metadata: Metadata = {
  title: "Politique de confidentialité — CaissePlus",
  description: "Comment CaissePlus collecte, utilise et protège les données personnelles, y compris celles issues de Facebook, Instagram, Google, LinkedIn, TikTok et YouTube.",
};

const mail = <a href={`mailto:${C}`}>{C}</a>;

export default function Confidentialite() {
  return (
    <PageLegale titre="Politique de confidentialité" maj="9 décembre 2026">
      <p>
        CaissePlus est un logiciel en ligne de caisse, de borne de commande, de boutique en ligne et de marketing
        pour les commerces et restaurants. Cette politique explique quelles données personnelles nous traitons,
        pourquoi, combien de temps, et quels sont vos droits. Elle s&apos;applique au site caisseplus.fr, aux espaces
        des boutiques (<em>&lt;boutique&gt;.caisseplus.fr</em> et leurs domaines personnalisés) et aux applications
        CaissePlus (Pocket, Écrans, Caisse+Pay).
      </p>

      <h2>1. Qui sommes-nous ?</h2>
      <p>
        CaissePlus est une marque de la société <strong>UPSKILLZ</strong>, SASU au capital de 500 €, immatriculée au
        RCS de Sarreguemines sous le numéro 911 215 085. Contact : {mail}.
      </p>
      <ul>
        <li>
          Pour les données des <strong>commerçants</strong> (comptes, abonnements, connexions aux réseaux sociaux),
          UPSKILLZ est <strong>responsable du traitement</strong>.
        </li>
        <li>
          Pour les données des <strong>clients des commerçants</strong> (commandes, tickets, fidélité, réservations),
          le commerçant est responsable du traitement et UPSKILLZ agit comme <strong>sous-traitant</strong> : nous
          traitons ces données uniquement pour fournir le service, sur ses instructions.
        </li>
      </ul>

      <h2>2. Données que nous collectons</h2>
      <ul>
        <li><strong>Compte et identification</strong> : nom, prénom, e-mail, téléphone, mot de passe chiffré, identifiant de connexion Google, Apple ou clé d&apos;accès (Face ID / empreinte).</li>
        <li><strong>Commerce</strong> : raison sociale, SIRET, adresse, coordonnées bancaires nécessaires aux virements, paramètres de la boutique.</li>
        <li><strong>Activité de caisse et de vente</strong> : produits, tickets, commandes, paiements (sans jamais stocker le numéro complet de carte), contrats de location, factures.</li>
        <li><strong>Clients finaux</strong> : prénom, contact, adresse de livraison, historique de commandes, points de fidélité, lorsque le client les fournit.</li>
        <li><strong>Données techniques</strong> : adresse IP, type d&apos;appareil et de navigateur, journaux de connexion et de sécurité.</li>
        <li><strong>Données issues des réseaux sociaux</strong> : détaillées à la section 3.</li>
      </ul>

      <h2>3. Connexion à Facebook, Instagram, LinkedIn, TikTok et YouTube</h2>
      <p>
        Le module « Marketing réseaux sociaux » permet à un commerçant de connecter, de façon volontaire et via la
        procédure officielle (OAuth) de chaque plateforme, ses propres comptes professionnels afin de publier ses
        contenus et d&apos;en suivre les résultats depuis CaissePlus.
      </p>
      <p>Lorsque vous connectez un compte, nous recevons et utilisons uniquement :</p>
      <ul>
        <li>votre identifiant et votre nom de profil sur la plateforme ;</li>
        <li>la liste des Pages Facebook, comptes Instagram professionnels, pages LinkedIn ou chaînes que vous gérez et que vous choisissez d&apos;autoriser ;</li>
        <li>les jetons d&apos;accès délivrés par la plateforme, <strong>stockés chiffrés</strong> ;</li>
        <li>les statistiques de vos publications (portée, impressions, mentions J&apos;aime, commentaires) et les commentaires reçus, pour les afficher dans votre tableau de bord.</li>
      </ul>
      <p>Ces données servent exclusivement à :</p>
      <ul>
        <li>publier ou programmer les contenus que <strong>vous</strong> avez créés ou validés ;</li>
        <li>vous afficher les performances de vos publications et vous permettre d&apos;y répondre ;</li>
        <li>vous proposer des heures de publication et des idées de contenus.</li>
      </ul>
      <p>
        Nous ne publions jamais sans votre action ou votre programmation explicite. Nous ne vendons pas ces données,
        ne les utilisons pas à des fins publicitaires, ne les partageons pas avec des tiers autres que les
        sous-traitants techniques listés ci-dessous, et ne les utilisons pas pour entraîner des modèles d&apos;intelligence
        artificielle. L&apos;utilisation des données reçues des API Google (YouTube) respecte la{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">politique relative aux données utilisateur des services d&apos;API Google</a>,
        y compris ses exigences d&apos;utilisation limitée.
      </p>
      <p>
        Vous pouvez déconnecter un compte à tout moment depuis CaissePlus (Marketing réseaux → Comptes) : les jetons
        sont alors supprimés. Vous pouvez aussi retirer l&apos;accès depuis la plateforme elle-même (par exemple
        Facebook → Paramètres → Intégrations professionnelles). Voir aussi notre page{" "}
        <a href="/suppression-donnees">Suppression des données</a>.
      </p>

      <h2>4. Finalités et bases légales</h2>
      <ul>
        <li><strong>Fournir le service</strong> (caisse, commandes, paiements, boutique en ligne, marketing) — exécution du contrat.</li>
        <li><strong>Facturation, comptabilité, conformité caisse (NF525)</strong> — obligation légale.</li>
        <li><strong>Sécurité, prévention de la fraude, support</strong> — intérêt légitime.</li>
        <li><strong>Notifications commerciales</strong> (e-mail, SMS, push) — consentement, retirable à tout moment.</li>
      </ul>

      <h2>5. Destinataires et sous-traitants</h2>
      <p>Les données ne sont jamais vendues. Elles sont accessibles à UPSKILLZ, au commerçant concerné, et aux prestataires techniques strictement nécessaires :</p>
      <ul>
        <li>hébergement et base de données : Vercel, Supabase, Cloudflare ;</li>
        <li>paiement : Stripe, SumUp, Laymoon, Crédit Mutuel-CIC (Monetico) selon le moyen choisi par le commerçant ;</li>
        <li>envoi d&apos;e-mails, SMS et notifications ;</li>
        <li>intelligence artificielle (Anthropic, OpenAI) pour la rédaction de textes et la création de visuels, sans transmission des jetons d&apos;accès aux réseaux sociaux ;</li>
        <li>cartographie et adresses : Google Maps ;</li>
        <li>les plateformes sociales elles-mêmes (Meta, LinkedIn, TikTok, Google), uniquement pour exécuter les publications que vous demandez.</li>
      </ul>
      <p>
        Certains prestataires sont situés hors de l&apos;Union européenne (notamment aux États-Unis). Les transferts sont
        encadrés par les clauses contractuelles types de la Commission européenne ou le Data Privacy Framework.
      </p>

      <h2>6. Durées de conservation</h2>
      <ul>
        <li>Compte commerçant : durée de l&apos;abonnement, puis 3 ans pour la relation commerciale.</li>
        <li>Pièces comptables et données de caisse : 10 ans (obligation légale).</li>
        <li>Jetons des réseaux sociaux : jusqu&apos;à la déconnexion du compte ou la fin de l&apos;abonnement ; statistiques associées supprimées dans les 30 jours suivants.</li>
        <li>Journaux techniques : 12 mois maximum.</li>
      </ul>

      <h2>7. Sécurité</h2>
      <p>
        Connexions chiffrées (HTTPS), jetons d&apos;accès chiffrés en base, cloisonnement strict des données entre
        boutiques, contrôle d&apos;accès par rôle et sauvegardes régulières.
      </p>

      <h2>8. Vos droits</h2>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de
        portabilité, ainsi que du droit de retirer votre consentement. Écrivez à {mail} ; nous répondons sous un mois.
        Si vous êtes client d&apos;un commerce utilisant CaissePlus, vous pouvez aussi vous adresser directement à ce
        commerce. Vous pouvez introduire une réclamation auprès de la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noreferrer">cnil.fr</a>).
      </p>

      <h2>9. Cookies</h2>
      <p>
        Nous utilisons uniquement des cookies et stockages techniques nécessaires au fonctionnement (session de
        connexion, panier, préférences). Aucun cookie publicitaire ni traceur de mesure d&apos;audience tiers.
      </p>

      <h2>10. Modifications</h2>
      <p>
        Cette politique peut évoluer. La date de mise à jour figure en haut de la page ; en cas de changement
        important, les commerçants sont prévenus par e-mail.
      </p>
    </PageLegale>
  );
}
