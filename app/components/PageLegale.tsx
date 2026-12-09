import { Logo } from "./Logo";

// Gabarit des pages légales (confidentialité, suppression des données) : en-tête nuit + texte sur fond clair.
export const CONTACT_LEGAL = "contact@caisseplus.fr";

export function PageLegale({ titre, maj, children }: { titre: string; maj: string; children: React.ReactNode }) {
  return (
    <main>
      <header className="cp-section-nuit" style={{ padding: "1.6rem 0 3.2rem" }}>
        <div className="cp-conteneur">
          <a href="/" aria-label="CaissePlus — accueil" style={{ display: "inline-flex" }}>
            <Logo on="dark" size={34} />
          </a>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 700, margin: "2.4rem 0 0.4rem" }}>{titre}</h1>
          <p style={{ color: "var(--texte-nuit-2)", margin: 0, fontSize: "0.9rem" }}>Dernière mise à jour : {maj}</p>
        </div>
      </header>
      <article className="cp-legal">
        <div className="cp-conteneur" style={{ maxWidth: 820 }}>{children}</div>
      </article>
      <footer className="cp-footer">
        <div className="cp-conteneur cp-footer-inner">
          <Logo on="dark" size={26} />
          <p>
            © {new Date().getFullYear()} CaissePlus, marque d&apos;UPSKILLZ ·{" "}
            <a href="/conditions">Conditions</a> · <a href="/confidentialite">Confidentialité</a> · <a href="/suppression-donnees">Suppression des données</a> ·{" "}
            <a href={`mailto:${CONTACT_LEGAL}`}>{CONTACT_LEGAL}</a>
          </p>
        </div>
      </footer>
    </main>
  );
}
