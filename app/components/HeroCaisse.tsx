"use client";
/* eslint-disable @next/next/no-img-element */
// Hero interactif : « boutiques » / « restaurants » sont cliquables.
//   • Restaurant : la photo telle quelle (caisse Le Palais du Kebab).
//   • Boutique   : l'interface Shahida Collection est posée en perspective sur les
//                  deux écrans de la même photo (caisse + afficheur client).
// Le bouton « Testez la caisse » et la rangée d'atouts ouvrent les démos en grand.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { EcranCaisse, EcranClient, FenetreDemoCaisse, etatApercuBoutique, type Depart, type Univers } from "./DemoCaisse";
import { FenetreDemoBorne } from "./DemoBorne";

// Photo du hero : 938 × 560 px. Coins des vitres mesurés sur la photo (px) : TL, TR, BR, BL.
const LARGEUR_PHOTO = 938;
const ECRAN_CAISSE = { l: 800, h: 500, coins: [[129, 91], [557, 34], [490, 417], [39, 412]] };
const ECRAN_CLIENT = { l: 480, h: 300, coins: [[612, 120], [782, 139], [840, 298], [670, 298]] };

/* Homographie : rectangle l × h → quadrilatère, en matrix3d CSS. */
type M3 = number[];
const adj = (m: M3): M3 => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mul = (a: M3, b: M3): M3 => {
  const c: M3 = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; }
  return c;
};
const mulV = (m: M3, v: number[]) => [0, 1, 2].map(i => m[3 * i] * v[0] + m[3 * i + 1] * v[1] + m[3 * i + 2] * v[2]);
const base = (p: number[][]): M3 => {
  const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
  const v = mulV(adj(m), [p[3][0], p[3][1], 1]);
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
};
function matrice(l: number, h: number, coins: number[][]) {
  const src = [[0, 0], [l, 0], [0, h], [l, h]];
  const dst = [coins[0], coins[1], coins[3], coins[2]]; // TL, TR, BL, BR
  const t = mul(base(dst), adj(base(src)));
  const n = t.map(x => x / t[8]);
  return `matrix3d(${[n[0], n[3], 0, n[6], n[1], n[4], 0, n[7], 0, 0, 1, 0, n[2], n[5], 0, n[8]].map(x => +x.toFixed(8)).join(",")})`;
}
const T_CAISSE = matrice(ECRAN_CAISSE.l, ECRAN_CAISSE.h, ECRAN_CAISSE.coins);
const T_CLIENT = matrice(ECRAN_CLIENT.l, ECRAN_CLIENT.h, ECRAN_CLIENT.coins);
const APERCU = etatApercuBoutique();
const rien = () => {};

type Atout = { icone: ReactNode; texte: string };
type Demo = { type: "caisse"; univers: Univers; depart: Depart } | { type: "borne" } | null;

export function HeroCaisse({ boutons, atouts }: { boutons: ReactNode; atouts: Atout[] }) {
  const [univers, setUnivers] = useState<Univers>("restaurant");
  const [demo, setDemo] = useState<Demo>(null);
  const [echelle, setEchelle] = useState(0);
  const photoRef = useRef<HTMLDivElement>(null);
  const fermer = useCallback(() => setDemo(null), []);

  // Échelle du calque = largeur affichée de la photo / largeur d'origine.
  useEffect(() => {
    const el = photoRef.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setEchelle(e.contentRect.width / LARGEUR_PHOTO));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mot = (u: Univers, texte: string) => (
    <button type="button" className={`cp-hero-mot ${univers === u ? "actif" : ""}`} aria-pressed={univers === u} onClick={() => setUnivers(u)}>{texte}</button>
  );

  // Chaque atout ouvre la démo au bon endroit.
  const ouvrirAtout = (texte: string) => {
    const t = texte.toLowerCase();
    if (t.includes("borne")) setDemo({ type: "borne" });
    else if (t.includes("location")) { setUnivers("boutique"); setDemo({ type: "caisse", univers: "boutique", depart: { vue: "locations" } }); }
    else if (t.includes("stock")) setDemo({ type: "caisse", univers, depart: { vue: "backoffice" } });
    else if (t.includes("paiement")) setDemo({ type: "caisse", univers, depart: { paiement: true } });
    else setDemo({ type: "caisse", univers, depart: {} });
  };

  return (
    <>
      <div className="cp-hero-grille">
        <div>
          <span className="cp-pastille">Logiciel de caisse SaaS</span>
          <h1>La caisse connectée pour {mot("boutique", "boutiques")} et {mot("restaurant", "restaurants")}</h1>
          <p className="cp-hero-texte">
            Vendez, encaissez, gérez vos stocks, vos locations et vos commandes, depuis un seul outil simple, puissant et 100 % en ligne.
          </p>
          {boutons}
        </div>

        <div className="cp-hero-visuel">
          <div className="mq-pos-photo" ref={photoRef}>
            <img src="/ecosysteme/caisse-double-ecran.webp" alt="Caisse CaissePlus double écran : écran vendeur et afficheur client" width={938} height={560} fetchPriority="high" />
            {echelle > 0 && (
              <div className={`cp-hero-calque ${univers === "boutique" ? "visible" : ""}`} style={{ transform: `scale(${echelle})` }} aria-hidden="true">
                <div className="cp-hero-vitre" style={{ width: ECRAN_CAISSE.l, height: ECRAN_CAISSE.h, transform: T_CAISSE }}>
                  <EcranCaisse e={APERCU} maj={rien} apercu />
                </div>
                <div className="cp-hero-vitre" style={{ width: ECRAN_CLIENT.l, height: ECRAN_CLIENT.h, transform: T_CLIENT }}>
                  <EcranClient e={APERCU} maj={rien} apercu />
                </div>
              </div>
            )}
            <button type="button" className="cp-hero-zone" aria-label="Ouvrir la démo de la caisse" onClick={() => setDemo({ type: "caisse", univers, depart: {} })} />
          </div>
          <div className="cp-hero-bascule">
            <div className="cp-hero-switch" role="group" aria-label="Type de commerce">
              <button type="button" className={univers === "restaurant" ? "actif" : ""} aria-pressed={univers === "restaurant"} onClick={() => setUnivers("restaurant")}>Restaurant</button>
              <button type="button" className={univers === "boutique" ? "actif" : ""} aria-pressed={univers === "boutique"} onClick={() => setUnivers("boutique")}>Boutique</button>
            </div>
            <button type="button" className="cp-demo-borne-btn" onClick={() => setDemo({ type: "caisse", univers, depart: {} })}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" /></svg>
              Testez la caisse {univers === "boutique" ? "boutique" : "restaurant"}
            </button>
          </div>
        </div>
      </div>

      <div className="cp-atouts">
        {atouts.map(a => (
          <button key={a.texte} type="button" className="cp-atout" onClick={() => ouvrirAtout(a.texte)}>
            {a.icone}
            {a.texte}
            <span className="cp-atout-essai">Essayer →</span>
          </button>
        ))}
      </div>

      {demo?.type === "caisse" && (
        <FenetreDemoCaisse univers={demo.univers} depart={demo.depart} onFermer={fermer} onUnivers={u => { setUnivers(u); setDemo({ type: "caisse", univers: u, depart: {} }); }} />
      )}
      {demo?.type === "borne" && <FenetreDemoBorne onFermer={fermer} />}
    </>
  );
}
