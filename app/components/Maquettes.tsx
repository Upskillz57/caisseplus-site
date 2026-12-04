/* eslint-disable @next/next/no-img-element */
// Maquettes produit dessinées en HTML/CSS (hero + écosystème).
// Toutes les tailles sont en em : chaque maquette se met à l'échelle de son
// conteneur (container queries, cf. .mq-* dans globals.css).

const PICTO = "/icons/picto-caisseplus.png";

const PRODUITS_PK = [
  { nom: "Assiette kebab", prix: "14,30 €", img: "/caisse/kebab-assiette.webp" },
  { nom: "Menu PK", prix: "12,90 €", img: "/ecosysteme/pk-menu.webp" },
  { nom: "Burger classic", prix: "9,90 €", img: "/caisse/burger.webp" },
  { nom: "Assiette tenders", prix: "13,90 €", img: "/caisse/tenders.webp" },
  { nom: "Sandwich poulet", prix: "8,90 €", img: "/caisse/sandwich-poulet.webp" },
  { nom: "Menu frites boisson", prix: "11,50 €", img: "/caisse/menu-frites-boisson.webp" },
  { nom: "Frites", prix: "3,50 €", img: "/caisse/frites.webp" },
  { nom: "Coca-Cola 33 cl", prix: "2,50 €", img: "/caisse/canette-coca-cola.png" },
];

const PANIER = [
  { nom: "Assiette kebab", prix: "14,30 €" },
  { nom: "Frites", prix: "3,50 €" },
  { nom: "Coca-Cola 33 cl", prix: "2,50 €" },
];

/* Écran de caisse (interface réelle : produits à gauche, encaissement à droite). */
function EcranCaisse() {
  return (
    <div className="mq-caisse">
      <div className="mq-caisse-haut">
        <img src={PICTO} alt="" className="mq-picto" />
        <span className="mq-marque">Caisse<b>Plus</b></span>
        <span className="mq-puce">Caisse</span>
        <span className="mq-espace" />
        <span className="mq-bonjour">Bonjour PK</span>
        <span className="mq-date">vendredi 4 décembre</span>
      </div>
      <div className="mq-caisse-corps">
        <div className="mq-caisse-gauche">
          <div className="mq-outils">
            <div className="mq-recherche">Rechercher un article…</div>
            <div className="mq-scanner">Scanner</div>
          </div>
          <div className="mq-cats">
            {["Tout", "Assiettes", "Menus", "Sandwichs", "Boissons"].map((c, i) => (
              <span key={c} className={i === 0 ? "actif" : ""}>{c}</span>
            ))}
          </div>
          <div className="mq-grille">
            {PRODUITS_PK.map(p => (
              <div key={p.nom} className="mq-produit">
                <div className="mq-produit-img"><img src={p.img} alt="" loading="lazy" /></div>
                <strong>{p.nom}</strong>
                <span>{p.prix}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mq-panier">
          <div className="mq-panier-titre">Encaissement</div>
          {PANIER.map(l => (
            <div key={l.nom} className="mq-panier-ligne"><span>1× {l.nom}</span><span>{l.prix}</span></div>
          ))}
          <div className="mq-panier-total"><span>TOTAL</span><strong>20,30 €</strong></div>
          <div className="mq-modes"><span className="actif">Sur place</span><span>À emporter</span></div>
          <div className="mq-valider">Valider · 20,30 €</div>
        </div>
      </div>
    </div>
  );
}

/* Hero : caisse double écran (visuel photo, bords fondus dans le fond du hero). */
export function CaisseDouble() {
  return (
    <div className="mq-pos-photo">
      <img
        src="/ecosysteme/caisse-double-ecran.webp"
        alt="Caisse CaissePlus double écran : écran vendeur et afficheur client"
        width={938}
        height={560}
        fetchPriority="high"
      />
    </div>
  );
}

/* Carte « Caisse tactile » : la même caisse, écran seul sur pied. */
export function MiniCaisse() {
  return (
    <div className="mq-cadre" aria-hidden="true">
      <div className="mq-mini">
        <div className="mq-mini-ecran"><EcranCaisse /></div>
        <div className="mq-mini-pied" />
        <div className="mq-mini-socle" />
      </div>
    </div>
  );
}

/* Carte « Gestion des stocks » : cartons + alertes. */
export function VisuelStock() {
  return (
    <div className="mq-cadre" aria-hidden="true">
      <div className="mq-stock">
        <div className="mq-carton mq-carton-1"><span className="mq-scotch" /></div>
        <div className="mq-carton mq-carton-2"><span className="mq-scotch" /></div>
        <div className="mq-carton mq-carton-3"><span className="mq-scotch" /><span className="mq-etiquette"><i /></span></div>
        <div className="mq-alertes">
          <div className="mq-alerte">
            <span className="mq-alerte-icone rouge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
            </span>
            <div><strong>Stock faible</strong><span className="mq-jauge"><i /></span></div>
          </div>
          <div className="mq-alerte">
            <span className="mq-alerte-icone vert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
            <div><strong>Réassort automatique</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Carte « Site et application » : la vraie application de Shahida Collection. */
export function TelephoneApp() {
  return (
    <div className="mq-cadre" aria-hidden="true">
      <div className="mq-tel">
        <div className="mq-tel-ecran">
          <img src="/ecosysteme/app-shahida.webp" alt="" loading="lazy" />
        </div>
      </div>
    </div>
  );
}

/* Carte « Borne de commande ». */
export function BorneCommande() {
  const tuiles = [
    { nom: "Burgers", img: "/caisse/burger.webp" },
    { nom: "Menus", img: "/caisse/menu-frites-boisson.webp" },
    { nom: "Boissons", img: "/caisse/canette-coca-cola.png" },
    { nom: "Assiettes", img: "/caisse/kebab-assiette.webp" },
  ];
  return (
    <div className="mq-cadre" aria-hidden="true">
      <div className="mq-borne-duo">
      <div className="mq-borne">
        <div className="mq-borne-ecran">
          <img src="/ecosysteme/pk-logo.svg" alt="" className="mq-borne-logo" />
          <div className="mq-borne-tuiles">
            {tuiles.map(t => (
              <div key={t.nom} className="mq-borne-tuile"><img src={t.img} alt="" loading="lazy" /><span>{t.nom}</span></div>
            ))}
          </div>
          <div className="mq-borne-bouton">Commander ›</div>
        </div>
        <div className="mq-borne-bas"><span className="mq-borne-lecteur" /><span className="mq-borne-fente" /></div>
      </div>
      {/* La même borne sur le téléphone du client */}
      <div className="mq-pk-tel">
        <div className="mq-pk-tel-ecran">
          <img src="/ecosysteme/pk-logo.svg" alt="" className="mq-pk-tel-logo" />
          <span className="mq-pk-tel-titre">Vous mangez…</span>
          <span className="mq-pk-tel-mode actif">Sur place</span>
          <span className="mq-pk-tel-mode">À emporter</span>
          <span className="mq-pk-tel-mode">Livraison</span>
          <span className="mq-pk-tel-barre">Commander →</span>
        </div>
      </div>
      </div>
    </div>
  );
}

/* Carte « Cuisine » : écran cuisine avec les commandes en cours. */
export function EcranCuisine() {
  const lignes = [
    { n: "#23", plat: "1× Assiette kebab", t: "2 min", c: "vert" },
    { n: "#24", plat: "2× Burger classic", t: "5 min", c: "orange" },
    { n: "#25", plat: "1× Assiette tenders", t: "7 min", c: "gris" },
  ];
  return (
    <div className="mq-cadre" aria-hidden="true">
      <div className="mq-cuisine">
        <div className="mq-cuisine-ecran">
          <div className="mq-cuisine-haut"><span>Cuisine</span><span>15:50</span></div>
          {lignes.map(l => (
            <div key={l.n} className={`mq-cuisine-ligne ${l.c}`}><b>{l.n}</b><span>{l.plat}</span><em>{l.t}</em></div>
          ))}
        </div>
        <div className="mq-cuisine-pied" />
        <div className="mq-cuisine-socle" />
      </div>
    </div>
  );
}

/* Carte « CaissePlus Pay » : terminal de paiement (photo détourée). */
export function Tpe() {
  return (
    <div className="mq-tpe-photo" aria-hidden="true">
      <img src="/ecosysteme/tpe-caisseplus-pay.webp" alt="" width={186} height={313} loading="lazy" />
    </div>
  );
}
