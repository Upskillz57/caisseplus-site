"use client";
/* eslint-disable @next/next/no-img-element */
// Démo interactive de la borne « Le Palais du Kebab », ouverte en grand PAR-DESSUS la
// page (fenêtre modale) : on reste sur le site. Deux appareils au choix — borne ou
// téléphone — avec le parcours complet : accueil → sur place / à emporter → carte →
// panier → paiement → commande envoyée en cuisine. Aucune donnée n'est envoyée.
// Rendue dans <body> (portail) : une carte parente transformée au survol piégerait
// sinon le position: fixed et l'empilement.
// Reprend l'identité de la vraie borne PK (ma-shahidacaisse, modeles/pk/blocs-pk.tsx).
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Barlow_Condensed, Passion_One } from "next/font/google";

const titre = Passion_One({ weight: ["400", "700"], subsets: ["latin"], display: "swap" });
const corps = Barlow_Condensed({ weight: ["500", "600", "700", "800"], subsets: ["latin"], display: "swap" });

const LOGO = "/ecosysteme/pk-logo.svg";

type Appareil = "borne" | "telephone";
type Ecran = "accueil" | "mode" | "carte" | "panier" | "paiement" | "merci";
type Mode = "Sur place" | "À emporter" | "Livraison";

const CATEGORIES = [
  { id: "assiettes", nom: "Assiettes", img: "/caisse/kebab-assiette.webp" },
  { id: "sandwichs", nom: "Sandwichs & burgers", img: "/caisse/burger.webp" },
  { id: "menus", nom: "Menus", img: "/ecosysteme/pk-menu.webp" },
  { id: "frites", nom: "Frites", img: "/caisse/frites.webp" },
  { id: "boissons", nom: "Boissons", img: "/caisse/canette-coca-cola.png" },
];

const PRODUITS = [
  { id: "a1", cat: "assiettes", nom: "Assiette kebab", prix: 14.3, img: "/caisse/kebab-assiette.webp" },
  { id: "a2", cat: "assiettes", nom: "Assiette tenders", prix: 13.9, img: "/caisse/tenders.webp" },
  { id: "s1", cat: "sandwichs", nom: "Sandwich poulet", prix: 8.9, img: "/caisse/sandwich-poulet.webp" },
  { id: "s2", cat: "sandwichs", nom: "Burger classic", prix: 9.9, img: "/caisse/burger.webp" },
  { id: "m1", cat: "menus", nom: "Menu PK", prix: 12.9, img: "/ecosysteme/pk-menu.webp" },
  { id: "m2", cat: "menus", nom: "Menu frites boisson", prix: 11.5, img: "/caisse/menu-frites-boisson.webp" },
  { id: "f1", cat: "frites", nom: "Frites", prix: 3.5, img: "/caisse/frites.webp" },
  { id: "b1", cat: "boissons", nom: "Coca-Cola", prix: 2.5, img: "/caisse/canette-coca-cola.png" },
  { id: "b2", cat: "boissons", nom: "Fanta orange", prix: 2.5, img: "/ecosysteme/boissons/canette-fanta-orange.png" },
  { id: "b3", cat: "boissons", nom: "Sprite", prix: 2.5, img: "/ecosysteme/boissons/canette-sprite.png" },
  { id: "b4", cat: "boissons", nom: "Oasis tropical", prix: 2.5, img: "/ecosysteme/boissons/canette-oasis-tropical.png" },
];

const euros = (n: number) => n.toFixed(2).replace(".", ",") + " €";

/* ───────── Écran de la borne (même contenu sur borne et téléphone) ───────── */
function EcranPK({ appareil }: { appareil: Appareil }) {
  const [ecran, setEcran] = useState<Ecran>("accueil");
  const [mode, setMode] = useState<Mode>("Sur place");
  const [cat, setCat] = useState(CATEGORIES[0].id);
  const [panier, setPanier] = useState<Record<string, number>>({});
  const [bump, setBump] = useState(0);

  const lignes = PRODUITS.filter(p => panier[p.id]).map(p => ({ ...p, qte: panier[p.id] }));
  const nb = lignes.reduce((s, l) => s + l.qte, 0);
  const total = lignes.reduce((s, l) => s + l.qte * l.prix, 0);

  const ajouter = (id: string, d = 1) => {
    setPanier(p => {
      const q = (p[id] ?? 0) + d;
      const n = { ...p };
      if (q <= 0) delete n[id]; else n[id] = q;
      return n;
    });
    if (d > 0) setBump(b => b + 1);
  };
  const recommencer = () => { setPanier({}); setCat(CATEGORIES[0].id); setEcran("accueil"); };

  // Paiement simulé : 2,4 s puis confirmation.
  useEffect(() => {
    if (ecran !== "paiement") return;
    const t = setTimeout(() => setEcran("merci"), 2400);
    return () => clearTimeout(t);
  }, [ecran]);

  const modes: { m: Mode; icone: React.ReactNode }[] = [
    { m: "Sur place", icone: <path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2M17 22V2c-2.2 1.6-3 4.5-3 8h3" /> },
    { m: "À emporter", icone: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" /></> },
    ...(appareil === "telephone" ? [{ m: "Livraison" as Mode, icone: <><path d="M1 4h14v12H1z" /><path d="M15 9h4l3 3v4h-7" /><circle cx="5.5" cy="18.5" r="2" /><circle cx="18.5" cy="18.5" r="2" /></> }] : []),
  ];

  return (
    <div className={`db-pk ${corps.className}`}>
      {ecran === "accueil" && (
        <button type="button" className="db-vue db-accueil" onClick={() => setEcran("mode")}>
          <img src={LOGO} alt="Le Palais du Kebab" className="db-accueil-logo" />
          <span className={`db-accueil-titre ${titre.className}`}>BIENVENUE !</span>
          <img src="/ecosysteme/pk-menu.webp" alt="" className="db-accueil-visuel" />
          <span className="db-accueil-touche">Touchez l&apos;écran pour commander</span>
        </button>
      )}

      {ecran === "mode" && (
        <div className="db-vue db-mode">
          <img src={LOGO} alt="Le Palais du Kebab" className="db-mode-logo" />
          <span className={`db-mode-titre ${titre.className}`}>Vous mangez…</span>
          <div className="db-mode-choix">
            {modes.map(({ m, icone }) => (
              <button key={m} type="button" className="db-mode-bouton" onClick={() => { setMode(m); setEcran("carte"); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icone}</svg>
                {m}
              </button>
            ))}
          </div>
        </div>
      )}

      {ecran === "carte" && (
        <div className="db-vue db-carte">
          <div className="db-entete-pk">
            <img src={LOGO} alt="Le Palais du Kebab" />
            <button type="button" className="db-puce-mode" onClick={() => setEcran("mode")}>{mode}</button>
          </div>
          <div className="db-carte-corps">
            <nav className="db-rail" aria-label="Catégories">
              {CATEGORIES.map(c => (
                <button key={c.id} type="button" className={`db-rail-item${cat === c.id ? " actif" : ""}`} onClick={() => setCat(c.id)}>
                  <img src={c.img} alt="" />
                  <span>{c.nom}</span>
                </button>
              ))}
            </nav>
            <div className="db-produits">
              <div className={`db-cat-titre ${titre.className}`}>{CATEGORIES.find(c => c.id === cat)?.nom}</div>
              <div className="db-grille" key={cat}>
                {PRODUITS.filter(p => p.cat === cat).map(p => (
                  <button key={p.id} type="button" className="db-produit" onClick={() => ajouter(p.id)}>
                    {panier[p.id] ? <span className="db-produit-qte">{panier[p.id]}</span> : null}
                    <img src={p.img} alt="" />
                    <strong>{p.nom}</strong>
                    <span>{euros(p.prix)}</span>
                    <i className="db-produit-plus" aria-hidden="true">+</i>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="db-barre">
            <span key={bump} className={`db-barre-panier${bump ? " bump" : ""}`}>
              Mon panier{nb > 0 && <b>{nb}</b>}
              <small>{euros(total)}</small>
            </span>
            <button type="button" className={`db-barre-commander ${titre.className}`} disabled={nb === 0} onClick={() => setEcran("panier")}>Commander →</button>
          </div>
        </div>
      )}

      {ecran === "panier" && (
        <div className="db-vue db-panier">
          <div className={`db-panier-titre ${titre.className}`}>Mon panier</div>
          <div className="db-panier-mode">{mode}</div>
          <div className="db-panier-lignes">
            {lignes.map(l => (
              <div key={l.id} className="db-panier-ligne">
                <img src={l.img} alt="" />
                <div><strong>{l.nom}</strong><span>{euros(l.prix * l.qte)}</span></div>
                <div className="db-qte">
                  <button type="button" aria-label={`Retirer un ${l.nom}`} onClick={() => ajouter(l.id, -1)}>−</button>
                  <b>{l.qte}</b>
                  <button type="button" aria-label={`Ajouter un ${l.nom}`} onClick={() => ajouter(l.id)}>+</button>
                </div>
              </div>
            ))}
            {lignes.length === 0 && <p className="db-vide">Votre panier est vide.</p>}
          </div>
          <div className="db-panier-total"><span>Total</span><strong>{euros(total)}</strong></div>
          <div className="db-panier-actions">
            <button type="button" className="db-secondaire" onClick={() => setEcran("carte")}>← Continuer</button>
            <button type="button" className={`db-principal ${titre.className}`} disabled={nb === 0} onClick={() => setEcran("paiement")}>Payer {euros(total)}</button>
          </div>
        </div>
      )}

      {ecran === "paiement" && (
        <div className="db-vue db-paiement">
          <div className="db-paiement-carte">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></svg>
            <span className="db-onde" /><span className="db-onde d2" />
          </div>
          <strong className={titre.className}>{appareil === "borne" ? "Présentez votre carte" : "Paiement sécurisé…"}</strong>
          <span>{appareil === "borne" ? "sur le terminal de paiement" : "Apple Pay, Google Pay ou carte bancaire"}</span>
          <span className="db-paiement-montant">{euros(total)}</span>
        </div>
      )}

      {ecran === "merci" && (
        <div className="db-vue db-merci">
          <span className="db-merci-coche">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
          </span>
          <strong className={titre.className}>MERCI !</strong>
          <span className="db-merci-num">Commande n° 42</span>
          <span className="db-merci-cuisine">Envoyée en cuisine</span>
          <span className="db-merci-info">{appareil === "borne" ? "Récupérez votre ticket ci-dessous." : "Vous serez prévenu dès qu'elle est prête."}</span>
          <button type="button" className={`db-principal ${titre.className}`} onClick={recommencer}>Nouvelle commande</button>
        </div>
      )}
    </div>
  );
}

/* ───────── Bouton + fenêtre de démo ───────── */
export function BoutonDemoBorne() {
  const [ouvert, setOuvert] = useState(false);
  const [appareil, setAppareil] = useState<Appareil>("borne");
  const [session, setSession] = useState(0);
  const fermerRef = useRef<HTMLButtonElement>(null);

  const ouvrir = () => {
    setAppareil(window.matchMedia("(max-width: 700px)").matches ? "telephone" : "borne");
    setSession(s => s + 1);
    setOuvert(true);
  };
  const fermer = useCallback(() => setOuvert(false), []);

  useEffect(() => {
    if (!ouvert) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fermerRef.current?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") fermer(); };
    window.addEventListener("keydown", touche);
    return () => { document.body.style.overflow = avant; window.removeEventListener("keydown", touche); };
  }, [ouvert, fermer]);

  return (
    <>
      <button type="button" className="cp-demo-borne-btn" onClick={ouvrir}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" /></svg>
        Cliquez et testez la borne
      </button>

      {ouvert && createPortal(
        <div className="db-voile" onClick={fermer}>
          <div className="db-boite" role="dialog" aria-modal="true" aria-label="Démo de la borne Le Palais du Kebab" onClick={e => e.stopPropagation()}>
            <div className="db-haut">
              <div className="db-onglets" role="tablist" aria-label="Appareil">
                {(["borne", "telephone"] as Appareil[]).map(a => (
                  <button key={a} type="button" role="tab" aria-selected={appareil === a} className={appareil === a ? "actif" : ""} onClick={() => setAppareil(a)}>
                    {a === "borne" ? "Borne" : "Téléphone"}
                  </button>
                ))}
              </div>
              <button ref={fermerRef} type="button" className="db-fermer" onClick={fermer} aria-label="Fermer la démo">×</button>
            </div>

            <div key={appareil} className={`db-appareil db-${appareil}`}>
              <div className="db-ecran"><EcranPK key={session} appareil={appareil} /></div>
              {appareil === "borne" && <div className="db-borne-pied"><span className="db-borne-lecteur" /><span className="db-borne-fente" /></div>}
            </div>

            <p className="db-note">Démo interactive · aucune commande réelle n&apos;est passée</p>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
