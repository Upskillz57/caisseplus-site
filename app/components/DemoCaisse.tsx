"use client";
/* eslint-disable @next/next/no-img-element */
// Démo interactive de la caisse double écran, ouverte en grand PAR-DESSUS la page
// (fenêtre modale, portail dans <body>) : à gauche l'écran caisse (vendeur), à droite
// l'écran client qui suit la vente en direct — reprend la vraie caisse
// (ma-shahidacaisse : components/caisse/CaissePage.tsx, app/caisse/ecran-client,
// app/borne/cuisine + components/borne/VoletsCuisine, app/back-office/page.tsx).
//   • Restaurant : Le Palais du Kebab — ingrédients à retirer, remises, client, envoi en
//                  cuisine (écran cuisine avec volets et réglages), ventes du jour.
//   • Boutique   : Shahida Collection — location (dates, acompte, caution et son mode),
//                  empreinte de caution au TPE, contrat signé du doigt, remises, client,
//                  contrats filtrés jour / semaine / mois, ventes du jour.
//   • Back-office : le tableau de bord (jour / semaine / mois / année, ‹ › pour changer).
// Rien n'est envoyé : tout vit dans l'état local du composant.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type Univers = "restaurant" | "boutique";
export type Vue = "caisse" | "ventes" | "locations" | "cuisine" | "backoffice";
type Etape = "vente" | "caution" | "signature" | "paiement" | "tpe" | "lien" | "especes" | "fini";
type ModePaiement = "Carte" | "Espèces" | "Lien";
type ModeResto = "Sur place" | "À emporter";
type ModeCaution = "maintenant" | "retrait";
type Periode = "jour" | "semaine" | "mois" | "annee";
type FiltreLoc = "jour" | "semaine" | "mois";

type Produit = { id: string; nom: string; prix: number; img: string; cat: string; type: "vente" | "location"; caution?: number; compo?: string[] };
type Ligne = {
  uid: number; p: Produit; qte: number; sans?: string[];
  remiseMontant?: number; remisePct?: number;
  du?: number; au?: number; acomptePct?: number; caution?: number; cautionMode?: ModeCaution;
};
type Client = { id: string; nom: string; tel: string; info: string };
type Vente = { n: number; heure: string; client?: string; lignes: { nom: string; qte: number; prix: number; type: string; sans?: string[] }[]; total: number; remise: number; paiement: string; detail?: string; nouveau?: boolean };
type StatutContrat = "a_enlever" | "en_cours" | "rendu";
type Contrat = { n: string; client: string; article: string; img: string; du: number; au: number; forfait: number; acompte: number; caution: number; cautionPosee: boolean; statut: StatutContrat; signature?: string | null; nouveau?: boolean };
type StatutCommande = "nouvelle" | "cuisine" | "prete";
type Commande = { n: number; mode: string; nom: string; canal: string; lignes: { nom: string; qte: number; sans?: string[]; compo?: string[] }[]; creeA: number; statut: StatutCommande; nouveau?: boolean };
type Modale = null | { type: "compo"; p: Produit; sans: string[] } | { type: "remise"; cible: number | "global" } | { type: "client"; raison?: string; creation?: boolean };

export type Etat = {
  univers: Univers;
  vue: Vue;
  cat: string;
  ticket: Ligne[];
  uid: number;
  resa: { p: Produit; du: number | null; au: number | null; acomptePct: number; caution: number; cautionMode: ModeCaution } | null;
  remiseGlobale: { montant?: number; pct?: number } | null;
  client: Client | null;
  modale: Modale;
  mode: ModeResto;
  etape: Etape;
  paiement: ModePaiement | null;
  recu: number | null;
  signature: string | null;
  ventes: Vente[];
  contrats: Contrat[];
  commandes: Commande[];
  dernier: Vente | null;
  dernierALocation: boolean;
  contratOuvert: string | null;
  venteOuverte: number | null;
  toast: string | null;
  prochain: number;
  // Locations
  locFiltre: FiltreLoc;
  locDecalage: number;
  // Back-office
  periode: Periode;
  decalage: number;
  // Écran cuisine
  cuisine: { theme: "nuit" | "jour"; dispo: "volets" | "colonnes" | "classique"; volet: null | "nouvelles" | "pretes"; zoom: number; details: boolean; coches: boolean; son: boolean; pause: boolean; reglages: boolean; faits: string[] };
};
type Maj = (f: (e: Etat) => Etat) => void;

/** Point de départ de la démo (depuis le hero ou la rangée d'atouts). */
export type Depart = { vue?: Vue; paiement?: boolean };

const euros = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const arrondi = (n: number) => Math.round(n * 100) / 100;
const PICTO = "/icons/picto-caisseplus.png";
const LOGO_PK = "/ecosysteme/pk-logo.svg";
const LOGO_SHAHIDA = "/shahida/logo-shahida.webp";

/* ───────── Catalogues ───────── */
const PRODUITS_PK: Produit[] = [
  { id: "r1", cat: "Assiettes", nom: "Assiette kebab veau", prix: 17.9, img: "/caisse/kebab-assiette.webp", type: "vente", compo: ["Salade", "Tomate", "Oignon", "Frites", "Sauce blanche"] },
  { id: "r2", cat: "Assiettes", nom: "Assiette tenders", prix: 14.9, img: "/caisse/tenders.webp", type: "vente", compo: ["Salade", "Tomate", "Frites", "Sauce algérienne"] },
  { id: "r3", cat: "Assiettes", nom: "Assiette cheeseburger", prix: 14.9, img: "/caisse/burger.webp", type: "vente", compo: ["Cheddar", "Salade", "Tomate", "Oignon", "Cornichon", "Frites"] },
  { id: "r4", cat: "Sandwichs", nom: "Sandwich poulet", prix: 8.9, img: "/caisse/sandwich-poulet.webp", type: "vente", compo: ["Salade", "Tomate", "Oignon", "Sauce blanche"] },
  { id: "r5", cat: "Menus", nom: "Menu PK", prix: 12.9, img: "/ecosysteme/pk-menu.webp", type: "vente", compo: ["Salade", "Tomate", "Oignon", "Sauce samouraï"] },
  { id: "r6", cat: "Menus", nom: "Menu frites boisson", prix: 11.5, img: "/caisse/menu-frites-boisson.webp", type: "vente", compo: ["Frites", "Ketchup"] },
  { id: "r7", cat: "Sandwichs", nom: "Frites", prix: 3.5, img: "/caisse/frites.webp", type: "vente" },
  { id: "r8", cat: "Boissons", nom: "Coca-Cola 33 cl", prix: 2.5, img: "/caisse/canette-coca-cola.png", type: "vente" },
  { id: "r9", cat: "Boissons", nom: "Fanta orange", prix: 2.5, img: "/ecosysteme/boissons/canette-fanta-orange.png", type: "vente" },
  { id: "r10", cat: "Boissons", nom: "Oasis tropical", prix: 2.5, img: "/ecosysteme/boissons/canette-oasis-tropical.png", type: "vente" },
];

const PRODUITS_SHAHIDA: Produit[] = [
  { id: "s1", cat: "Location", nom: "Takchita Qamar Royale", prix: 90, img: "/shahida/qamar-royale.webp", type: "location", caution: 300 },
  { id: "s2", cat: "Location", nom: "Caftan Zahra Al Ward", prix: 80, img: "/shahida/zahra-al-ward.webp", type: "location", caution: 200 },
  { id: "s3", cat: "Location", nom: "Takchita Lalla Malak", prix: 160, img: "/shahida/lalla-malak.webp", type: "location", caution: 400 },
  { id: "s4", cat: "Location", nom: "Takchita Zafir", prix: 160, img: "/shahida/zafir.webp", type: "location", caution: 400 },
  { id: "s5", cat: "Location", nom: "Takchita Qasr Royal", prix: 160, img: "/shahida/qasr-royal.webp", type: "location", caution: 400 },
  { id: "s6", cat: "Location", nom: "Caftan Layal", prix: 70, img: "/shahida/caftan-layal.webp", type: "location", caution: 200 },
  { id: "s7", cat: "Location", nom: "Takchita Sakina", prix: 130, img: "/shahida/sakina.webp", type: "location", caution: 300 },
  { id: "s8", cat: "Accessoires", nom: "Parure dorée", prix: 70, img: "/shahida/parure.webp", type: "location", caution: 150 },
  { id: "s9", cat: "Vente", nom: "Takchita Nekra", prix: 130, img: "/shahida/nekra.webp", type: "vente" },
  { id: "s10", cat: "Vente", nom: "Kimono brocart", prix: 70, img: "/shahida/kimono-brocard.webp", type: "vente" },
  { id: "s11", cat: "Accessoires", nom: "Babouches argentées", prix: 28, img: "/shahida/babouche-argentee.webp", type: "vente" },
  { id: "s12", cat: "Accessoires", nom: "Boucles d'oreilles", prix: 12.9, img: "/shahida/boucle.webp", type: "vente" },
];

const CLIENTS: Record<Univers, Client[]> = {
  boutique: [
    { id: "c1", nom: "Amina Benali", tel: "06 12 •• •• 48", info: "3 achats · 1 location" },
    { id: "c2", nom: "Yasmine Kaddour", tel: "07 81 •• •• 05", info: "Location en cours" },
    { id: "c3", nom: "Sara Meziane", tel: "06 44 •• •• 92", info: "Avoir 25,00 €" },
    { id: "c4", nom: "Imane Tahri", tel: "06 70 •• •• 31", info: "2 achats" },
    { id: "c5", nom: "Nadia Rahmani", tel: "07 52 •• •• 77", info: "Cliente depuis 2025" },
  ],
  restaurant: [
    { id: "k1", nom: "Karim Bouzid", tel: "06 33 •• •• 12", info: "Fidélité : 120 pts" },
    { id: "k2", nom: "Sofia Laurent", tel: "07 20 •• •• 64", info: "Fidélité : 45 pts" },
    { id: "k3", nom: "Mehdi Arfaoui", tel: "06 91 •• •• 08", info: "Fidélité : 210 pts · 1 menu offert" },
  ],
};

const catalogue = (u: Univers) => (u === "restaurant" ? PRODUITS_PK : PRODUITS_SHAHIDA);
const categories = (u: Univers) => (u === "restaurant" ? ["Tout", "Assiettes", "Sandwichs", "Menus", "Boissons"] : ["Tout", "Location", "Vente", "Accessoires"]);

/* ───────── Dates (décalage en jours depuis aujourd'hui) ───────── */
const dateDe = (j: number) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + j); return d; };
const ecartJours = (d: Date) => { const a = dateDe(0); const b = new Date(d); b.setHours(12, 0, 0, 0); return Math.round((b.getTime() - a.getTime()) / 86400000); };
const jourCourt = (j: number) => dateDe(j).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const jourLong = (j: number) => dateDe(j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const heureMaintenant = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const duree = (du: number, au: number) => { const n = au - du + 1; return `${n} jour${n > 1 ? "s" : ""}`; };

/** Plage (en décalages de jours) d'un filtre jour / semaine / mois / année, décalée de n périodes. */
function plage(p: Periode, n: number): { debut: number; fin: number; titre: string } {
  if (p === "jour") return { debut: n, fin: n, titre: n === 0 ? `Aujourd'hui · ${jourLong(0)}` : n === -1 ? `Hier · ${jourLong(-1)}` : n === 1 ? `Demain · ${jourLong(1)}` : jourLong(n) };
  if (p === "semaine") {
    const dow = (dateDe(0).getDay() + 6) % 7;
    const debut = -dow + 7 * n;
    return { debut, fin: debut + 6, titre: `Semaine du ${dateDe(debut).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} au ${dateDe(debut + 6).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}` };
  }
  if (p === "mois") {
    const d0 = dateDe(0); const premier = new Date(d0.getFullYear(), d0.getMonth() + n, 1, 12); const dernier = new Date(d0.getFullYear(), d0.getMonth() + n + 1, 0, 12);
    const t = premier.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    return { debut: ecartJours(premier), fin: ecartJours(dernier), titre: t.charAt(0).toUpperCase() + t.slice(1) };
  }
  const d0 = dateDe(0); const a = d0.getFullYear() + n;
  return { debut: ecartJours(new Date(a, 0, 1, 12)), fin: ecartJours(new Date(a, 11, 31, 12)), titre: String(a) };
}

/* Petit générateur pseudo-aléatoire déterministe (chiffres du tableau de bord). */
function alea(graine: string) {
  let h = 1779033703 ^ graine.length;
  for (let i = 0; i < graine.length; i++) { h = Math.imul(h ^ graine.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/* ───────── Données de départ ───────── */
function ventesDepart(u: Univers): Vente[] {
  const v = (n: number, heure: string, lignes: Vente["lignes"], total: number, paiement: string, detail?: string, client?: string): Vente => ({ n, heure, lignes, total, remise: 0, paiement, detail, client });
  if (u === "restaurant") return [
    v(138, "12:04", [{ nom: "Menu PK", qte: 2, prix: 12.9, type: "vente" }, { nom: "Coca-Cola 33 cl", qte: 2, prix: 2.5, type: "vente" }], 30.8, "Carte", "Sur place"),
    v(139, "12:11", [{ nom: "Assiette kebab veau", qte: 1, prix: 17.9, type: "vente", sans: ["Oignon"] }], 17.9, "Espèces", "À emporter"),
    v(140, "12:26", [{ nom: "Assiette tenders", qte: 1, prix: 14.9, type: "vente" }, { nom: "Frites", qte: 1, prix: 3.5, type: "vente" }], 18.4, "Borne · carte", "Sur place"),
    v(141, "12:39", [{ nom: "Sandwich poulet", qte: 3, prix: 8.9, type: "vente" }, { nom: "Fanta orange", qte: 3, prix: 2.5, type: "vente" }], 34.2, "Carte", "À emporter"),
    v(142, "12:52", [{ nom: "Menu frites boisson", qte: 1, prix: 11.5, type: "vente" }], 11.5, "Mobile · en ligne", "À emporter"),
  ];
  return [
    v(61, "10:18", [{ nom: "Takchita Lalla Malak", qte: 1, prix: 160, type: "location" }], 48, "Carte", "Acompte 30 % · reste 112,00 €", "Yasmine Kaddour"),
    v(62, "11:02", [{ nom: "Kimono brocart", qte: 1, prix: 70, type: "vente" }, { nom: "Babouches argentées", qte: 1, prix: 28, type: "vente" }], 98, "Carte"),
    v(63, "14:35", [{ nom: "Caftan Layal", qte: 1, prix: 70, type: "location" }], 70, "Espèces", "Location soldée", "Sara Meziane"),
    v(64, "15:10", [{ nom: "Boucles d'oreilles", qte: 2, prix: 12.9, type: "vente" }], 25.8, "Lien de paiement"),
  ];
}

function contratsDepart(): Contrat[] {
  return [
    { n: "L-0148", client: "Yasmine Kaddour", article: "Takchita Lalla Malak", img: "/shahida/lalla-malak.webp", du: 0, au: 2, forfait: 160, acompte: 48, caution: 400, cautionPosee: false, statut: "a_enlever" },
    { n: "L-0147", client: "Sara Meziane", article: "Caftan Layal", img: "/shahida/caftan-layal.webp", du: -2, au: 0, forfait: 70, acompte: 70, caution: 200, cautionPosee: true, statut: "en_cours" },
    { n: "L-0146", client: "Imane Tahri", article: "Takchita Sakina", img: "/shahida/sakina.webp", du: 0, au: 1, forfait: 130, acompte: 39, caution: 300, cautionPosee: true, statut: "a_enlever" },
    { n: "L-0144", client: "Leïla Haddad", article: "Takchita Zafir", img: "/shahida/zafir.webp", du: 3, au: 5, forfait: 160, acompte: 48, caution: 400, cautionPosee: false, statut: "a_enlever" },
    { n: "L-0143", client: "Inès Belkacem", article: "Caftan Zahra Al Ward", img: "/shahida/zahra-al-ward.webp", du: -1, au: 1, forfait: 80, acompte: 80, caution: 200, cautionPosee: true, statut: "en_cours" },
    { n: "L-0142", client: "Nadia Rahmani", article: "Takchita Qasr Royal", img: "/shahida/qasr-royal.webp", du: -6, au: -4, forfait: 160, acompte: 160, caution: 400, cautionPosee: true, statut: "rendu" },
    { n: "L-0141", client: "Kenza Amrani", article: "Parure dorée", img: "/shahida/parure.webp", du: 12, au: 14, forfait: 70, acompte: 21, caution: 150, cautionPosee: false, statut: "a_enlever" },
  ];
}

function commandesDepart(): Commande[] {
  const il = (min: number) => Date.now() - min * 60000;
  return [
    { n: 140, mode: "Sur place", nom: "Table 4", canal: "Caisse", lignes: [{ nom: "Assiette tenders", qte: 1, compo: PRODUITS_PK[1].compo }, { nom: "Frites", qte: 1 }], creeA: il(9), statut: "cuisine" },
    { n: 141, mode: "À emporter", nom: "Sofia", canal: "Borne", lignes: [{ nom: "Sandwich poulet", qte: 3, sans: ["Oignon"], compo: PRODUITS_PK[3].compo }, { nom: "Fanta orange", qte: 3 }], creeA: il(6), statut: "cuisine" },
    { n: 144, mode: "Livraison", nom: "Mehdi A.", canal: "En ligne", lignes: [{ nom: "Assiette kebab veau", qte: 2, sans: ["Tomate"], compo: PRODUITS_PK[0].compo }, { nom: "Coca-Cola 33 cl", qte: 2 }], creeA: il(1), statut: "nouvelle" },
    { n: 142, mode: "À emporter", nom: "Karim", canal: "Borne", lignes: [{ nom: "Menu frites boisson", qte: 1, compo: PRODUITS_PK[5].compo }], creeA: il(14), statut: "prete" },
  ];
}

const CUISINE_DEFAUT: Etat["cuisine"] = { theme: "nuit", dispo: "volets", volet: null, zoom: 1, details: false, coches: false, son: true, pause: false, reglages: false, faits: [] };

export function etatInitial(u: Univers, depart: Depart = {}): Etat {
  const e: Etat = {
    univers: u, vue: depart.vue ?? "caisse", cat: "Tout", ticket: [], uid: 1, resa: null, remiseGlobale: null, client: null, modale: null, mode: "Sur place",
    etape: "vente", paiement: null, recu: null, signature: null,
    ventes: ventesDepart(u), contrats: u === "boutique" ? contratsDepart() : [], commandes: u === "restaurant" ? commandesDepart() : [],
    dernier: null, dernierALocation: false, contratOuvert: null, venteOuverte: null, toast: null, prochain: u === "restaurant" ? 145 : 65,
    locFiltre: "jour", locDecalage: 0, periode: "jour", decalage: 0, cuisine: CUISINE_DEFAUT,
  };
  if (depart.paiement) {
    const cat = catalogue(u);
    const lignes = u === "restaurant" ? [cat[4], cat[7]] : [cat[9], cat[10]];
    return { ...e, vue: "caisse", ticket: lignes.map((p, i) => ({ uid: i + 1, p, qte: 1 })), uid: lignes.length + 1, etape: "paiement" };
  }
  return e;
}

/** Ticket figé pour l'aperçu du hero (pas de dates : rendu identique serveur / navigateur). */
export function etatApercuBoutique(): Etat {
  const e = etatInitial("boutique");
  const p = PRODUITS_SHAHIDA;
  return { ...e, client: CLIENTS.boutique[0], ticket: [{ uid: 1, p: p[0], qte: 1, acomptePct: 30, caution: 300, cautionMode: "maintenant" }, { uid: 2, p: p[10], qte: 1 }], uid: 3 };
}

/* ───────── Calculs du ticket ───────── */
const brutLigne = (l: Ligne) => l.p.prix * l.qte;
const remiseLigne = (l: Ligne) => Math.min(brutLigne(l), l.remiseMontant ?? (l.remisePct ? brutLigne(l) * l.remisePct / 100 : 0));
const netLigne = (l: Ligne) => brutLigne(l) - remiseLigne(l);

function totaux(e: Etat) {
  const brut = e.ticket.reduce((s, l) => s + brutLigne(l), 0);
  const remLignes = e.ticket.reduce((s, l) => s + remiseLigne(l), 0);
  const sousTotal = brut - remLignes;
  const g = e.remiseGlobale;
  const remGlobale = Math.min(sousTotal, g?.montant ?? (g?.pct ? sousTotal * g.pct / 100 : 0));
  const total = sousTotal - remGlobale;
  const f = sousTotal > 0 ? total / sousTotal : 1; // remise globale répartie au prorata
  const locs = e.ticket.filter(l => l.p.type === "location");
  const locations = locs.reduce((s, l) => s + netLigne(l) * f, 0);
  const acompte = locs.reduce((s, l) => s + arrondi(netLigne(l) * f * (l.acomptePct ?? 100) / 100), 0);
  const reste = arrondi(locations - acompte);
  const cautionMaintenant = locs.filter(l => l.cautionMode === "maintenant").reduce((s, l) => s + (l.caution ?? 0), 0);
  const cautionRetrait = locs.filter(l => l.cautionMode !== "maintenant").reduce((s, l) => s + (l.caution ?? 0), 0);
  return { brut, remise: remLignes + remGlobale, remGlobale, sousTotal, total, locations, acompte, reste, aEncaisser: arrondi(total - reste), cautionMaintenant, cautionRetrait, aLocation: locs.length > 0 };
}

/* ───────── Actions ───────── */
function ajouterProduit(e: Etat, p: Produit): Etat {
  if (e.etape !== "vente") return e;
  if (p.type === "location") return { ...e, resa: { p, du: null, au: null, acomptePct: 30, caution: p.caution ?? 0, cautionMode: "maintenant" } };
  if (p.compo?.length) return { ...e, modale: { type: "compo", p, sans: [] } };
  return ajouterLigne(e, p, []);
}
function ajouterLigne(e: Etat, p: Produit, sans: string[]): Etat {
  const cle = sans.slice().sort().join("|");
  const ex = e.ticket.find(l => l.p.id === p.id && (l.sans ?? []).slice().sort().join("|") === cle && !l.remiseMontant && !l.remisePct);
  if (ex) return { ...e, modale: null, ticket: e.ticket.map(l => (l === ex ? { ...l, qte: l.qte + 1 } : l)) };
  return { ...e, modale: null, ticket: [...e.ticket, { uid: e.uid, p, qte: 1, sans: sans.length ? sans : undefined }], uid: e.uid + 1 };
}

/** « Valider » : client obligatoire pour une location, puis caution → signature → paiement. */
function valider(e: Etat): Etat {
  const t = totaux(e);
  if (t.aLocation && !e.client) return { ...e, modale: { type: "client", raison: "Le contrat de location est au nom de la cliente : associez-la d'abord." } };
  if (t.cautionMaintenant > 0) return { ...e, etape: "caution" };
  if (t.aLocation) return { ...e, etape: "signature" };
  return { ...e, etape: "paiement" };
}

function finaliser(e: Etat): Etat {
  const t = totaux(e);
  const heure = heureMaintenant();
  const n = e.prochain;
  const vente: Vente = {
    n, heure, client: e.client?.nom,
    lignes: e.ticket.map(l => ({ nom: l.p.nom, qte: l.qte, prix: l.p.prix, type: l.p.type, sans: l.sans })),
    total: t.aEncaisser, remise: t.remise, paiement: e.paiement === "Lien" ? "Lien de paiement" : e.paiement ?? "Carte",
    detail: e.univers === "restaurant" ? e.mode : t.reste > 0 ? `Acompte · reste ${euros(t.reste)} à l'enlèvement` : undefined,
    nouveau: true,
  };
  const dejaNouveaux = e.contrats.filter(c => c.nouveau).length;
  const f = t.sousTotal > 0 ? t.total / t.sousTotal : 1;
  const nouveauxContrats: Contrat[] = e.ticket.filter(l => l.p.type === "location").map((l, i) => ({
    n: `L-0${149 + dejaNouveaux + i}`, client: e.client?.nom ?? "Cliente", article: l.p.nom, img: l.p.img,
    du: l.du ?? 1, au: l.au ?? 3, forfait: arrondi(netLigne(l) * f), acompte: arrondi(netLigne(l) * f * (l.acomptePct ?? 100) / 100),
    caution: l.caution ?? 0, cautionPosee: l.cautionMode === "maintenant", statut: "a_enlever", signature: e.signature, nouveau: true,
  }));
  const commande: Commande[] = e.univers === "restaurant"
    ? [{ n, mode: e.mode, nom: e.client?.nom.split(" ")[0] ?? (e.mode === "Sur place" ? "Comptoir" : `N° ${n}`), canal: "Caisse", lignes: e.ticket.map(l => ({ nom: l.p.nom, qte: l.qte, sans: l.sans, compo: l.p.compo })), creeA: Date.now(), statut: "cuisine", nouveau: true }]
    : [];
  return {
    ...e, etape: "fini", dernier: vente, dernierALocation: t.aLocation, prochain: n + 1,
    ventes: [...e.ventes, vente], contrats: [...nouveauxContrats, ...e.contrats], commandes: [...e.commandes, ...commande],
  };
}

const nouvelleVente = (e: Etat): Etat => ({ ...e, ticket: [], resa: null, remiseGlobale: null, client: null, modale: null, etape: "vente", paiement: null, recu: null, signature: null, dernier: null });

/* ───────── Petits éléments ───────── */
function Ic({ children, taille = "1.1em" }: { children: ReactNode; taille?: string }) {
  return <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

function FauxQr() {
  const n = 21;
  const cases: ReactNode[] = [];
  const repere = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let plein: boolean;
    if (repere(x, y)) {
      const lx = x < 7 ? x : x - (n - 7); const ly = y < 7 ? y : y - (n - 7);
      plein = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
    } else plein = ((x * 7 + y * 13 + x * y * 3) % 5) < 2;
    if (plein) cases.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className="dc-qr" aria-hidden="true"><rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />{cases}</svg>;
}

function SignatureDessin() {
  return (
    <svg viewBox="0 0 220 70" className="dc-sig-dessin" aria-hidden="true">
      <path d="M8 50c14-30 26-38 30-30s-10 34-4 34 18-40 26-38-6 30 2 30 14-22 22-22 4 18 12 16 10-14 18-14 6 10 14 10 20-8 36-12 30-6 44-8" fill="none" stroke="#1d2b4f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const Sans = ({ liste }: { liste?: string[] }) => liste?.length ? <span className="dc-sans">{liste.map(s => <b key={s}>SANS {s}</b>)}</span> : null;

function sousTitreLigne(l: Ligne) {
  if (l.p.type === "location") {
    const dates = l.du !== undefined && l.au !== undefined ? `${jourCourt(l.du)} → ${jourCourt(l.au)}` : "forfait";
    return `Location · ${dates}`;
  }
  return `Vente · ×${l.qte}`;
}

/* ═════════════════ ÉCRAN CAISSE ═════════════════ */
export function EcranCaisse({ e, maj, apercu = false }: { e: Etat; maj: Maj; apercu?: boolean }) {
  const u = e.univers;
  const onglets: { v: Vue; nom: string }[] = [
    { v: "caisse", nom: "Caisse" },
    { v: "ventes", nom: "Ventes du jour" },
    u === "boutique" ? { v: "locations", nom: "Locations" } : { v: "cuisine", nom: "Cuisine" },
    { v: "backoffice", nom: "Back-office" },
  ];
  const aFaire = u === "boutique" ? e.contrats.filter(c => c.statut === "a_enlever" && c.du === 0).length : e.commandes.filter(c => c.statut !== "prete").length;

  return (
    <div className={`dc-c u-${u}`} aria-hidden={apercu || undefined}>
      <div className="dc-c-haut">
        {u === "restaurant"
          ? <span className="dc-c-marque"><img src={PICTO} alt="" />Caisse<b>Plus</b></span>
          : <span className="dc-c-marque dc-c-marque-sh"><img src={LOGO_SHAHIDA} alt="Shahida Collection" /></span>}
        <nav className="dc-c-onglets">
          {onglets.map(o => (
            <button key={o.v} type="button" tabIndex={apercu ? -1 : 0} className={e.vue === o.v ? "actif" : ""} onClick={() => maj(x => ({ ...x, vue: o.v, contratOuvert: null, venteOuverte: null }))}>
              {o.nom}
              {(o.v === "locations" || o.v === "cuisine") && aFaire > 0 && <i>{aFaire}</i>}
            </button>
          ))}
        </nav>
        <span className="dc-c-bonjour">{u === "restaurant" ? "Bonjour PK Metz" : "Bonjour Shahida"}</span>
      </div>

      <div className="dc-c-corps">
        {e.vue === "caisse" && <VueVente e={e} maj={maj} apercu={apercu} />}
        {e.vue === "ventes" && <VueVentes e={e} maj={maj} />}
        {e.vue === "locations" && <VueLocations e={e} maj={maj} />}
        {e.vue === "cuisine" && <VueCuisine e={e} maj={maj} />}
        {e.vue === "backoffice" && <TableauDeBord e={e} maj={maj} />}
      </div>

      {e.toast && <div className="dc-c-toast" key={e.toast}>{e.toast}</div>}
    </div>
  );
}

/* ───────── Vue « Caisse » : produits + ticket ───────── */
function VueVente({ e, maj, apercu }: { e: Etat; maj: Maj; apercu: boolean }) {
  const u = e.univers;
  const t = totaux(e);
  const produits = catalogue(u).filter(p => e.cat === "Tout" || p.cat === e.cat);
  const ti = apercu ? -1 : 0;

  return (
    <div className="dc-vente">
      <div className="dc-vente-gauche">
        <div className="dc-outils">
          <div className="dc-recherche"><Ic><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Ic>Rechercher un article…</div>
          <div className="dc-scanner"><Ic><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M15 8v8" /></Ic>Scanner</div>
        </div>
        <div className="dc-cats">
          {categories(u).map(c => (
            <button key={c} type="button" tabIndex={ti} className={e.cat === c ? "actif" : ""} onClick={() => maj(x => ({ ...x, cat: c }))}>{c}</button>
          ))}
        </div>
        <div className="dc-grille">
          {produits.map(p => (
            <button key={p.id} type="button" tabIndex={ti} className="dc-produit" onClick={() => maj(x => ajouterProduit(x, p))} disabled={e.etape !== "vente"}>
              <span className="dc-produit-img"><img src={p.img} alt="" loading="lazy" /></span>
              {p.type === "location" && <span className="dc-badge-loc">Location</span>}
              <strong>{p.nom}</strong>
              <span>{euros(p.prix)}{p.type === "location" && <em> forfait</em>}</span>
            </button>
          ))}
        </div>
      </div>

      <aside className="dc-ticket">
        <div className="dc-ticket-titre">Encaissement</div>
        {e.client ? (
          <div className="dc-client-bloc">
            <span className="dc-client-av">{e.client.nom.split(" ").map(m => m[0]).join("").slice(0, 2)}</span>
            <div><strong>{e.client.nom}</strong><small>{e.client.info}</small></div>
            {e.etape === "vente" && !apercu && <button type="button" className="dc-x" aria-label="Retirer le client" onClick={() => maj(x => ({ ...x, client: null }))}>×</button>}
          </div>
        ) : (
          <button type="button" tabIndex={ti} className="dc-associer" disabled={e.etape !== "vente"} onClick={() => maj(x => ({ ...x, modale: { type: "client" } }))}>+ Associer un client (optionnel)</button>
        )}
        {e.ticket.length === 0 ? (
          <div className="dc-ticket-vide">
            <span><Ic taille="1.6em"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></Ic></span>
            <strong>Sélectionnez un article</strong>
            <small>pour l&apos;ajouter au ticket</small>
          </div>
        ) : (
          <div className="dc-ticket-lignes">
            {e.ticket.map(l => {
              const rem = remiseLigne(l);
              return (
                <div key={l.uid} className="dc-ligne">
                  <img src={l.p.img} alt="" />
                  <div>
                    <strong>{l.qte > 1 && l.p.type === "vente" ? `${l.qte}× ` : ""}{l.p.nom}</strong>
                    <small>{sousTitreLigne(l)}</small>
                    {l.p.type === "location" && <small className="dc-ligne-loc">Acompte {l.acomptePct ?? 100} % · caution {euros(l.caution ?? 0)} {l.cautionMode === "maintenant" ? "maintenant" : "au retrait"}</small>}
                    <Sans liste={l.sans} />
                    {e.etape === "vente" && !apercu && (
                      <button type="button" className={`dc-lien-remise ${rem > 0 ? "actif" : ""}`} onClick={() => maj(x => ({ ...x, modale: { type: "remise", cible: l.uid } }))}>
                        {rem > 0 ? `Remise −${euros(rem)}` : "+ Remise"}
                      </button>
                    )}
                    {(e.etape !== "vente" || apercu) && rem > 0 && <small className="dc-vert">Remise −{euros(rem)}</small>}
                  </div>
                  <span>{rem > 0 && <s>{euros(brutLigne(l))}</s>}{euros(netLigne(l))}</span>
                  {e.etape === "vente" && !apercu && (
                    <button type="button" className="dc-ligne-moins" aria-label={`Retirer ${l.p.nom}`} onClick={() => maj(x => ({ ...x, ticket: x.ticket.flatMap(y => (y.uid !== l.uid ? [y] : y.qte > 1 ? [{ ...y, qte: y.qte - 1 }] : [])) }))}>−</button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="dc-ticket-bas">
          {e.ticket.length > 0 && (
            <>
              {t.remise > 0 && <div className="dc-tot-ligne dc-vert"><span>Remise(s)</span><span>−{euros(t.remise)}</span></div>}
              {e.etape === "vente" && !apercu && (
                <button type="button" className={`dc-lien-remise ${t.remGlobale > 0 ? "actif" : ""}`} onClick={() => maj(x => ({ ...x, modale: { type: "remise", cible: "global" } }))}>
                  {t.remGlobale > 0 ? `Remise globale : −${euros(t.remGlobale)}` : "+ Remise globale"}
                </button>
              )}
            </>
          )}
          {u === "boutique" && t.aLocation && (
            <>
              {t.cautionMaintenant > 0 && <div className="dc-tot-ligne"><span>Caution · empreinte maintenant</span><span>{euros(t.cautionMaintenant)}</span></div>}
              {t.cautionRetrait > 0 && <div className="dc-tot-ligne"><span>Caution · au retrait</span><span>{euros(t.cautionRetrait)}</span></div>}
              {t.reste > 0 && <div className="dc-tot-ligne"><span>Total {euros(t.total)} · reste à l&apos;enlèvement</span><span>{euros(t.reste)}</span></div>}
            </>
          )}
          <div className="dc-total"><span>{t.reste > 0 ? "À ENCAISSER" : "TOTAL"}</span><strong>{euros(t.aEncaisser)}</strong></div>
          {u === "restaurant" && (
            <div className="dc-modes">
              {(["Sur place", "À emporter"] as ModeResto[]).map(m => (
                <button key={m} type="button" tabIndex={ti} className={e.mode === m ? "actif" : ""} onClick={() => maj(x => ({ ...x, mode: m }))}>{m}</button>
              ))}
            </div>
          )}
          <button type="button" tabIndex={ti} className="dc-valider" disabled={e.ticket.length === 0 || e.etape !== "vente"} onClick={() => maj(valider)}>
            {t.aLocation ? (t.cautionMaintenant > 0 ? "Caution puis contrat" : "Faire signer le contrat") : "Valider"} · {euros(t.aEncaisser)}
          </button>
        </div>
      </aside>

      {e.resa && <FenetreLocation e={e} maj={maj} />}
      {e.modale?.type === "compo" && <FenetreCompo e={e} maj={maj} />}
      {e.modale?.type === "remise" && <FenetreRemise e={e} maj={maj} />}
      {e.modale?.type === "client" && <FenetreClient e={e} maj={maj} />}
      {e.etape !== "vente" && <PanneauEncaissement e={e} maj={maj} />}
    </div>
  );
}

/* Ingrédients à retirer (plats composés). */
function FenetreCompo({ e, maj }: { e: Etat; maj: Maj }) {
  const m = e.modale as Extract<Modale, { type: "compo" }>;
  const basculer = (i: string) => maj(x => {
    const mm = x.modale as Extract<Modale, { type: "compo" }>;
    return { ...x, modale: { ...mm, sans: mm.sans.includes(i) ? mm.sans.filter(s => s !== i) : [...mm.sans, i] } };
  });
  return (
    <div className="dc-fenetre-voile">
      <div className="dc-fenetre">
        <div className="dc-fenetre-tete">
          <img src={m.p.img} alt="" />
          <div><strong>{m.p.nom}</strong><small>{euros(m.p.prix)} · touchez un ingrédient pour le retirer</small></div>
          <button type="button" className="dc-x" aria-label="Annuler" onClick={() => maj(x => ({ ...x, modale: null }))}>×</button>
        </div>
        <p className="dc-fenetre-aide">Composition</p>
        <div className="dc-compo">
          {m.p.compo!.map(i => {
            const retire = m.sans.includes(i);
            return <button key={i} type="button" className={retire ? "retire" : ""} onClick={() => basculer(i)}>{retire ? <>SANS <s>{i}</s></> : i}</button>;
          })}
        </div>
        <button type="button" className="dc-valider" onClick={() => maj(x => ajouterLigne(x, m.p, m.sans))}>
          Ajouter au ticket{m.sans.length ? ` · sans ${m.sans.join(", ").toLowerCase()}` : ""}
        </button>
      </div>
    </div>
  );
}

/* Remise sur une ligne ou sur tout le ticket (montant ou pourcentage, comme la caisse). */
function FenetreRemise({ e, maj }: { e: Etat; maj: Maj }) {
  const m = e.modale as Extract<Modale, { type: "remise" }>;
  const ligne = m.cible === "global" ? null : e.ticket.find(l => l.uid === m.cible) ?? null;
  const t = totaux(e);
  const base = ligne ? brutLigne(ligne) : t.sousTotal;
  const initial = ligne ? (ligne.remisePct ? { mode: "pct", v: ligne.remisePct } : { mode: "montant", v: ligne.remiseMontant ?? 0 }) : (e.remiseGlobale?.pct ? { mode: "pct", v: e.remiseGlobale.pct } : { mode: "montant", v: e.remiseGlobale?.montant ?? 0 });
  const [mode, setMode] = useState<"montant" | "pct">(initial.mode as "montant" | "pct");
  const [valeur, setValeur] = useState<number>(initial.v);
  const calc = Math.min(base, mode === "montant" ? valeur : base * valeur / 100);
  const appliquer = (montant?: number, pct?: number) => maj(x => {
    if (m.cible === "global") return { ...x, modale: null, remiseGlobale: montant || pct ? { montant, pct } : null };
    return { ...x, modale: null, ticket: x.ticket.map(l => (l.uid === m.cible ? { ...l, remiseMontant: montant, remisePct: pct } : l)) };
  });
  const rapides = mode === "pct" ? [5, 10, 15, 20] : [2, 5, 10, 20].filter(v => v < base);
  return (
    <div className="dc-fenetre-voile">
      <div className="dc-fenetre">
        <div className="dc-fenetre-tete dc-fenetre-tete-simple">
          <div><strong>{ligne ? `Remise · ${ligne.p.nom}` : "Remise globale sur le ticket"}</strong><small>Base {euros(base)}</small></div>
          <button type="button" className="dc-x" aria-label="Fermer" onClick={() => maj(x => ({ ...x, modale: null }))}>×</button>
        </div>
        <div className="dc-segment">
          {(["montant", "pct"] as const).map(x => <button key={x} type="button" className={mode === x ? "actif" : ""} onClick={() => { setMode(x); setValeur(0); }}>{x === "montant" ? "Montant (€)" : "Pourcentage (%)"}</button>)}
        </div>
        <div className="dc-rapides">
          {rapides.map(v => <button key={v} type="button" className={valeur === v ? "actif" : ""} onClick={() => setValeur(v)}>{mode === "pct" ? `${v} %` : euros(v)}</button>)}
          <input type="number" min={0} step={mode === "pct" ? 1 : 0.5} value={valeur || ""} placeholder="Autre" onChange={ev => setValeur(Math.max(0, Number(ev.target.value)))} aria-label="Valeur de la remise" />
        </div>
        <p className="dc-fenetre-aide">Remise : <span className="dc-vert">−{euros(calc)}</span> · nouveau prix {euros(base - calc)}</p>
        <div className="dc-boutons-2">
          <button type="button" className="dc-btn-contour" onClick={() => appliquer(undefined, undefined)}>Supprimer</button>
          <button type="button" className="dc-valider" disabled={valeur <= 0} onClick={() => (mode === "montant" ? appliquer(valeur, undefined) : appliquer(undefined, valeur))}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}

/* Associer un client (recherche ou création), comme la vraie caisse. */
function FenetreClient({ e, maj }: { e: Etat; maj: Maj }) {
  const m = e.modale as Extract<Modale, { type: "client" }>;
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ prenom: "", nom: "", tel: "" });
  const liste = CLIENTS[e.univers].filter(c => c.nom.toLowerCase().includes(q.toLowerCase()) || c.tel.replace(/\D/g, "").includes(q.replace(/\D/g, "") || "§"));
  const choisir = (c: Client) => maj(x => {
    const y = { ...x, client: c, modale: null as Modale };
    return m.raison ? valider(y) : y;
  });
  return (
    <div className="dc-fenetre-voile">
      <div className="dc-fenetre">
        <div className="dc-fenetre-tete dc-fenetre-tete-simple">
          <div><strong>{m.creation ? "Nouveau client" : "Associer un client"}</strong><small>{m.raison ?? "Historique, fidélité et tickets envoyés par e-mail"}</small></div>
          <button type="button" className="dc-x" aria-label="Fermer" onClick={() => maj(x => ({ ...x, modale: null }))}>×</button>
        </div>
        {m.creation ? (
          <>
            <div className="dc-form">
              <input placeholder="Prénom" value={form.prenom} onChange={ev => setForm({ ...form, prenom: ev.target.value })} />
              <input placeholder="Nom" value={form.nom} onChange={ev => setForm({ ...form, nom: ev.target.value })} />
              <input placeholder="Téléphone" value={form.tel} onChange={ev => setForm({ ...form, tel: ev.target.value })} />
            </div>
            <p className="dc-note-petite">Le client peut aussi remplir ses coordonnées lui-même sur l&apos;écran client.</p>
            <div className="dc-boutons-2">
              <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, modale: { ...m, creation: false } }))}>Retour</button>
              <button type="button" className="dc-valider" disabled={!form.prenom.trim()} onClick={() => choisir({ id: "nouveau", nom: `${form.prenom.trim()} ${form.nom.trim()}`.trim(), tel: form.tel || "—", info: "Nouveau client" })}>Créer</button>
            </div>
          </>
        ) : (
          <>
            <input className="dc-champ" autoFocus placeholder="Nom ou téléphone…" value={q} onChange={ev => setQ(ev.target.value)} />
            <div className="dc-clients">
              {liste.map(c => (
                <button key={c.id} type="button" onClick={() => choisir(c)}>
                  <span className="dc-client-av">{c.nom.split(" ").map(x => x[0]).join("").slice(0, 2)}</span>
                  <span><strong>{c.nom}</strong><small>{c.tel} · {c.info}</small></span>
                </button>
              ))}
              {liste.length === 0 && <p className="dc-note-petite">Aucun client trouvé.</p>}
            </div>
            <button type="button" className="dc-associer" onClick={() => maj(x => ({ ...x, modale: { ...m, creation: true } }))}>+ Créer un nouveau client</button>
          </>
        )}
      </div>
    </div>
  );
}

/* Location : dates, montant, acompte, caution et son mode (l'écran client suit en direct). */
function FenetreLocation({ e, maj }: { e: Etat; maj: Maj }) {
  const r = e.resa!;
  const jours = Array.from({ length: 14 }, (_, i) => i);
  const majResa = (patch: Partial<NonNullable<Etat["resa"]>>) => maj(x => ({ ...x, resa: { ...x.resa!, ...patch } }));
  const choisir = (j: number) => maj(x => {
    const s = x.resa!;
    if (s.du === null || s.au !== null || j < s.du) return { ...x, resa: { ...s, du: j, au: null } };
    return { ...x, resa: { ...s, au: j } };
  });
  const pret = r.du !== null && r.au !== null;
  const acompte = arrondi(r.p.prix * r.acomptePct / 100);
  return (
    <div className="dc-fenetre-voile">
      <div className="dc-fenetre dc-fenetre-large">
        <div className="dc-fenetre-tete">
          <img src={r.p.img} alt="" />
          <div><strong>Location — {r.p.nom}</strong><small>{r.du === null ? "Choisissez le jour d'enlèvement" : r.au === null ? "Choisissez le jour de retour" : `${duree(r.du, r.au)} · du ${jourCourt(r.du)} au ${jourCourt(r.au)}`}</small></div>
          <button type="button" className="dc-x" aria-label="Annuler" onClick={() => maj(x => ({ ...x, resa: null }))}>×</button>
        </div>
        <div className="dc-cal">
          {jours.map(j => {
            const d = dateDe(j);
            const dedans = r.du !== null && r.au !== null && j > r.du && j < r.au;
            const bout = j === r.du || j === r.au;
            return (
              <button key={j} type="button" className={`${bout ? "bout" : ""} ${dedans ? "dedans" : ""}`} onClick={() => choisir(j)}>
                <small>{j === 0 ? "Auj." : d.toLocaleDateString("fr-FR", { weekday: "short" })}</small>
                <strong>{d.getDate()}</strong>
              </button>
            );
          })}
        </div>
        <div className="dc-loc-grille">
          <div className="dc-loc-bloc">
            <small>Montant de la location</small>
            <strong>{euros(r.p.prix)} <em>forfait</em></strong>
          </div>
          <div className="dc-loc-bloc">
            <small>Acompte aujourd&apos;hui</small>
            <div className="dc-rapides dc-rapides-petits">
              {[30, 50, 100].map(p => <button key={p} type="button" className={r.acomptePct === p ? "actif" : ""} onClick={() => majResa({ acomptePct: p })}>{p === 100 ? "Tout" : `${p} %`}</button>)}
            </div>
            <span className="dc-loc-montant">{euros(acompte)} <em>· reste {euros(r.p.prix - acompte)} à l&apos;enlèvement</em></span>
          </div>
          <div className="dc-loc-bloc">
            <small>Caution</small>
            <div className="dc-caution-ligne">
              <input type="number" min={0} step={50} value={r.caution} onChange={ev => majResa({ caution: Math.max(0, Number(ev.target.value)) })} aria-label="Montant de la caution" />
              <span>€</span>
            </div>
            <div className="dc-segment dc-segment-petit">
              <button type="button" className={r.cautionMode === "maintenant" ? "actif" : ""} onClick={() => majResa({ cautionMode: "maintenant" })}>Empreinte maintenant · Caisse+Pay</button>
              <button type="button" className={r.cautionMode === "retrait" ? "actif" : ""} onClick={() => majResa({ cautionMode: "retrait" })}>Au retrait</button>
            </div>
          </div>
        </div>
        <button type="button" className="dc-valider" disabled={!pret}
          onClick={() => maj(x => ({ ...x, resa: null, ticket: [...x.ticket, { uid: x.uid, p: r.p, qte: 1, du: r.du!, au: r.au!, acomptePct: r.acomptePct, caution: r.caution, cautionMode: r.cautionMode }], uid: x.uid + 1 }))}>
          {pret ? `Ajouter au ticket · acompte ${euros(acompte)}` : "Choisissez les dates"}
        </button>
      </div>
    </div>
  );
}

/* Encaissement : caution → signature → paiement → TPE / espèces / lien → ticket. */
function PanneauEncaissement({ e, maj }: { e: Etat; maj: Maj }) {
  const t = totaux(e);

  // Caution (empreinte), TPE et lien : simulés.
  useEffect(() => {
    if (e.etape === "caution") {
      const id = setTimeout(() => maj(x => (x.etape === "caution" ? { ...x, etape: "signature", toast: `Empreinte de ${euros(totaux(x).cautionMaintenant)} posée ✓` } : x)), 3000);
      return () => clearTimeout(id);
    }
    if (e.etape !== "tpe" && e.etape !== "lien") return;
    const id = setTimeout(() => maj(x => (x.etape === "tpe" || x.etape === "lien" ? finaliser(x) : x)), e.etape === "tpe" ? 2600 : 3400);
    return () => clearTimeout(id);
  }, [e.etape, maj]);

  let contenu: ReactNode = null;
  if (e.etape === "caution") contenu = (
    <>
      <span className="dc-tpe-anim"><img src="/ecosysteme/tpe-caisseplus-pay.webp" alt="" /><i /></span>
      <small className="dc-pay-libelle">Caution · empreinte bancaire</small>
      <strong className="dc-pay-montant">{euros(t.cautionMaintenant)}</strong>
      <p>Présentez la carte de {e.client?.nom.split(" ")[0] ?? "la cliente"} sur le TPE CaissePlus Pay. Le montant est <b>bloqué, pas débité</b>, puis libéré au retour.</p>
      <div className="dc-points"><i /><i /><i /></div>
      <button type="button" className="dc-lien-btn" onClick={() => maj(x => ({ ...x, etape: "vente" }))}>Annuler</button>
    </>
  );
  else if (e.etape === "signature") contenu = (
    <>
      {t.cautionMaintenant > 0 && <span className="dc-ok-puce">✓ Empreinte de caution posée</span>}
      <span className="dc-attente-icone"><Ic taille="1.8em"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" /></Ic></span>
      <strong>Contrat envoyé sur l&apos;écran client</strong>
      <p>{e.client?.nom.split(" ")[0] ?? "La cliente"} relit et signe du doigt, en face.</p>
      <span className="dc-fleche-client">Signez à sa place sur l&apos;écran client</span>
      <div className="dc-points"><i /><i /><i /></div>
      <button type="button" className="dc-lien-btn" onClick={() => maj(x => ({ ...x, etape: "vente" }))}>Annuler</button>
    </>
  );
  else if (e.etape === "paiement") contenu = (
    <>
      {e.signature && <span className="dc-ok-puce">✓ Contrat signé par {e.client?.nom ?? "la cliente"}</span>}
      <small className="dc-pay-libelle">{t.reste > 0 ? "Acompte à encaisser" : "Montant à encaisser"}</small>
      <strong className="dc-pay-montant">{euros(t.aEncaisser)}</strong>
      <div className="dc-pay-modes">
        <button type="button" onClick={() => maj(x => ({ ...x, paiement: "Carte", etape: "tpe" }))}>
          <Ic taille="1.6em"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></Ic>Carte<small>CaissePlus Pay</small>
        </button>
        <button type="button" onClick={() => maj(x => ({ ...x, paiement: "Espèces", etape: "especes" }))}>
          <Ic taille="1.6em"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></Ic>Espèces<small>rendu monnaie</small>
        </button>
        <button type="button" onClick={() => maj(x => ({ ...x, paiement: "Lien", etape: "lien" }))}>
          <Ic taille="1.6em"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></Ic>QR code<small>sur son téléphone</small>
        </button>
      </div>
      <button type="button" className="dc-lien-btn" onClick={() => maj(x => ({ ...x, etape: "vente", signature: null }))}>Retour au ticket</button>
    </>
  );
  else if (e.etape === "tpe") contenu = (
    <>
      <span className="dc-tpe-anim"><img src="/ecosysteme/tpe-caisseplus-pay.webp" alt="" /><i /></span>
      <strong>{euros(t.aEncaisser)} envoyés au terminal</strong>
      <p>Présentez la carte sans contact sur le TPE CaissePlus Pay…</p>
      <div className="dc-points"><i /><i /><i /></div>
    </>
  );
  else if (e.etape === "lien") contenu = (
    <>
      <span className="dc-attente-icone"><Ic taille="1.8em"><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></Ic></span>
      <strong>QR code affiché sur l&apos;écran client</strong>
      <p>Le client scanne et paie {euros(t.aEncaisser)} depuis son téléphone…</p>
      <div className="dc-points"><i /><i /><i /></div>
    </>
  );
  else if (e.etape === "especes") {
    const billets = [20, 50, 100, 200].filter(b => b >= t.aEncaisser).slice(0, 3);
    const choix = [Math.ceil(t.aEncaisser), ...billets].filter((v, i, a) => a.indexOf(v) === i);
    contenu = (
      <>
        <small className="dc-pay-libelle">À encaisser</small>
        <strong className="dc-pay-montant">{euros(t.aEncaisser)}</strong>
        <small className="dc-pay-libelle">Montant reçu</small>
        <div className="dc-billets">
          {choix.map(v => <button key={v} type="button" className={e.recu === v ? "actif" : ""} onClick={() => maj(x => ({ ...x, recu: v }))}>{euros(v)}</button>)}
        </div>
        {e.recu !== null && <div className="dc-rendu">À rendre : <strong>{euros(e.recu - t.aEncaisser)}</strong></div>}
        <button type="button" className="dc-valider" disabled={e.recu === null} onClick={() => maj(finaliser)}>Valider l&apos;encaissement</button>
        <button type="button" className="dc-lien-btn" onClick={() => maj(x => ({ ...x, etape: "paiement", recu: null }))}>Autre moyen de paiement</button>
      </>
    );
  }
  else if (e.etape === "fini" && e.dernier) contenu = (
    <>
      <span className="dc-succes"><Ic taille="1.8em"><path d="M20 6 9 17l-5-5" /></Ic></span>
      <strong>Vente enregistrée · ticket n° {String(e.dernier.n).padStart(6, "0")}</strong>
      <p>
        {e.univers === "restaurant"
          ? `${e.mode} · commande envoyée en cuisine.${e.client ? ` +${Math.round(e.dernier.total)} pts fidélité pour ${e.client.nom.split(" ")[0]}.` : ""}`
          : e.dernierALocation ? "Contrat signé ajouté aux locations et envoyé par e-mail à la cliente." : e.client ? "Ticket envoyé par e-mail à la cliente." : "Ticket prêt à imprimer."}
      </p>
      <span className="dc-nf">Ticket signé et chaîné · conforme NF525</span>
      <div className="dc-fin-actions">
        <button type="button" onClick={() => maj(x => ({ ...x, toast: "Ticket imprimé 🧾" }))}>Imprimer</button>
        <button type="button" onClick={() => maj(x => {
          const ouvrir = x.univers === "boutique" && x.dernierALocation;
          const dernier = x.dernier?.n ?? null;
          const premier = x.contrats[0];
          const base = nouvelleVente(x);
          if (ouvrir && premier) {
            const filtre: FiltreLoc = premier.du === 0 ? "jour" : premier.du <= 6 ? "semaine" : "mois";
            return { ...base, vue: "locations", locFiltre: filtre, locDecalage: 0, contratOuvert: premier.n };
          }
          return { ...base, vue: x.univers === "restaurant" ? "cuisine" : "ventes", venteOuverte: dernier };
        })}>
          {e.univers === "boutique" ? (e.dernierALocation ? "Voir le contrat" : "Ventes du jour") : "Voir en cuisine"}
        </button>
        <button type="button" className="dc-valider" onClick={() => maj(nouvelleVente)}>Nouvelle vente</button>
      </div>
    </>
  );

  return <div className="dc-encaisse-voile"><div className="dc-encaisse">{contenu}</div></div>;
}

/* ───────── Vue « Ventes du jour » ───────── */
function VueVentes({ e, maj }: { e: Etat; maj: Maj }) {
  const ca = e.ventes.reduce((s, v) => s + v.total, 0);
  const liste = [...e.ventes].reverse();
  const ouverte = e.ventes.find(v => v.n === e.venteOuverte) ?? null;
  return (
    <div className="dc-page">
      <div className="dc-page-tete">
        <div><h3>Ventes du jour</h3><small>{jourLong(0)}</small></div>
        <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, toast: "Clôture Z en fin de journée, automatique ou manuelle" }))}>Clôture Z</button>
      </div>
      <div className="dc-kpis">
        <div><small>Chiffre d&apos;affaires</small><strong>{euros(ca)}</strong></div>
        <div><small>Tickets</small><strong>{e.ventes.length}</strong></div>
        <div><small>Panier moyen</small><strong>{euros(ca / Math.max(1, e.ventes.length))}</strong></div>
      </div>
      <div className="dc-deux">
        <div className="dc-liste">
          {liste.map(v => (
            <button key={v.n} type="button" className={`dc-liste-ligne ${v.nouveau ? "nouveau" : ""} ${e.venteOuverte === v.n ? "actif" : ""}`} onClick={() => maj(x => ({ ...x, venteOuverte: v.n }))}>
              <span className="dc-heure">{v.heure}</span>
              <span className="dc-liste-txt"><strong>N° {String(v.n).padStart(6, "0")}{v.client ? ` · ${v.client}` : ""}</strong><small>{v.lignes.map(l => `${l.qte}× ${l.nom}`).join(", ")}</small></span>
              <span className="dc-liste-droite"><strong>{euros(v.total)}</strong><small>{v.paiement}</small></span>
              {v.nouveau && <i className="dc-nouveau">Nouveau</i>}
            </button>
          ))}
        </div>
        <div className="dc-detail">
          {ouverte ? (
            <>
              <h4>Ticket n° {String(ouverte.n).padStart(6, "0")}</h4>
              <small>{ouverte.heure} · {ouverte.paiement}{ouverte.client ? ` · ${ouverte.client}` : ""}</small>
              <div className="dc-detail-lignes">
                {ouverte.lignes.map((l, i) => <div key={i}><span>{l.qte}× {l.nom}{l.type === "location" ? " (location)" : ""}{l.sans?.length ? ` — sans ${l.sans.join(", ").toLowerCase()}` : ""}</span><span>{euros(l.prix * l.qte)}</span></div>)}
              </div>
              {ouverte.remise > 0 && <div className="dc-tot-ligne dc-vert"><span>Remise(s)</span><span>−{euros(ouverte.remise)}</span></div>}
              {ouverte.detail && <p className="dc-detail-note">{ouverte.detail}</p>}
              <div className="dc-detail-total"><span>Encaissé</span><strong>{euros(ouverte.total)}</strong></div>
              <div className="dc-detail-actions">
                <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, toast: "Duplicata imprimé 🧾" }))}>Réimprimer</button>
                <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, toast: "Avoir créé : le ticket d'origine reste chaîné (NF525)" }))}>Avoir / remboursement</button>
              </div>
            </>
          ) : <p className="dc-detail-vide">Touchez une vente pour voir le ticket.</p>}
        </div>
      </div>
    </div>
  );
}

/* ───────── Barre de période (jour / semaine / mois…) ───────── */
function BarrePeriode<P extends string>({ periodes, actuelle, decalage, titre, onPeriode, onDecalage, futur = false }: {
  periodes: { k: P; nom: string }[]; actuelle: P; decalage: number; titre: string; onPeriode: (p: P) => void; onDecalage: (d: number) => void; futur?: boolean;
}) {
  return (
    <div className="dc-barre-periode">
      <div className="dc-segment">
        {periodes.map(p => <button key={p.k} type="button" className={actuelle === p.k ? "actif" : ""} onClick={() => onPeriode(p.k)}>{p.nom}</button>)}
      </div>
      <div className="dc-nav-periode">
        <button type="button" aria-label="Période précédente" onClick={() => onDecalage(decalage - 1)}>‹</button>
        <span key={titre}>{titre}</span>
        <button type="button" aria-label="Période suivante" disabled={!futur && decalage >= 0} onClick={() => onDecalage(futur ? decalage + 1 : Math.min(0, decalage + 1))}>›</button>
      </div>
      {decalage !== 0 && <button type="button" className="dc-lien-btn" onClick={() => onDecalage(0)}>↺ Aujourd&apos;hui</button>}
    </div>
  );
}

/* ───────── Vue « Locations » (contrats, filtre jour / semaine / mois) ───────── */
const LIBELLE_STATUT: Record<StatutContrat, string> = { a_enlever: "À enlever", en_cours: "En cours", rendu: "Rendu" };

function VueLocations({ e, maj }: { e: Etat; maj: Maj }) {
  const pl = plage(e.locFiltre, e.locDecalage);
  const c = e.contrats.find(x => x.n === e.contratOuvert) ?? null;
  const changer = (n: string, patch: Partial<Contrat>, toast: string) => maj(x => ({ ...x, toast, contrats: x.contrats.map(k => (k.n === n ? { ...k, ...patch } : k)) }));

  let groupes: { titre: string; liste: Contrat[] }[];
  if (e.locFiltre === "jour") {
    const j = pl.debut;
    groupes = [
      { titre: "Enlèvements", liste: e.contrats.filter(k => k.du === j) },
      { titre: "Retours", liste: e.contrats.filter(k => k.au === j) },
      { titre: "En cours ce jour-là", liste: e.contrats.filter(k => k.du < j && k.au > j) },
    ];
  } else {
    groupes = [{ titre: "Contrats de la période", liste: e.contrats.filter(k => k.du <= pl.fin && k.au >= pl.debut).sort((a, b) => a.du - b.du) }];
  }
  const total = groupes.reduce((s, g) => s + g.liste.length, 0);

  return (
    <div className="dc-page">
      <div className="dc-page-tete">
        <div><h3>Contrats de location</h3><small>Enlèvements, retours et cautions</small></div>
        <div className="dc-compteurs">
          {(["a_enlever", "en_cours", "rendu"] as StatutContrat[]).map(s => <span key={s} className={`st-${s}`}>{LIBELLE_STATUT[s]} · {e.contrats.filter(k => k.statut === s).length}</span>)}
        </div>
      </div>
      <BarrePeriode periodes={[{ k: "jour" as FiltreLoc, nom: "Jour" }, { k: "semaine", nom: "Semaine" }, { k: "mois", nom: "Mois" }]} actuelle={e.locFiltre} decalage={e.locDecalage} titre={pl.titre} futur
        onPeriode={p => maj(x => ({ ...x, locFiltre: p, locDecalage: 0 }))} onDecalage={d => maj(x => ({ ...x, locDecalage: d }))} />
      <div className="dc-deux">
        <div className="dc-liste">
          {total === 0 && <p className="dc-detail-vide">Aucun contrat sur cette période.</p>}
          {groupes.filter(g => g.liste.length > 0).map(g => (
            <div key={g.titre} className="dc-groupe">
              <span className="dc-groupe-titre">{g.titre} · {g.liste.length}</span>
              {g.liste.map(k => (
                <button key={k.n + g.titre} type="button" className={`dc-liste-ligne ${k.nouveau ? "nouveau" : ""} ${e.contratOuvert === k.n ? "actif" : ""}`} onClick={() => maj(x => ({ ...x, contratOuvert: k.n }))}>
                  <img src={k.img} alt="" className="dc-liste-img" />
                  <span className="dc-liste-txt"><strong>{k.article}</strong><small>{k.client} · {jourCourt(k.du)} → {jourCourt(k.au)}</small></span>
                  <span className={`dc-statut st-${k.statut}`}>{LIBELLE_STATUT[k.statut]}</span>
                  {k.nouveau && <i className="dc-nouveau">Nouveau</i>}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="dc-detail">
          {c ? (
            <div className="dc-contrat">
              <div className="dc-contrat-tete"><img src={LOGO_SHAHIDA} alt="" /><div><h4>Contrat de location n° {c.n}</h4><small>Shahida Collection · {c.client}</small></div></div>
              <div className="dc-contrat-grille">
                <span>Article</span><strong>{c.article}</strong>
                <span>Enlèvement</span><strong>{jourCourt(c.du)}</strong>
                <span>Retour</span><strong>{jourCourt(c.au)}</strong>
                <span>Montant</span><strong>{euros(c.forfait)}</strong>
                <span>Acompte payé</span><strong>{euros(c.acompte)}{c.forfait - c.acompte > 0 ? ` · reste ${euros(c.forfait - c.acompte)}` : " · soldé"}</strong>
                <span>Caution</span><strong>{euros(c.caution)} · {c.statut === "rendu" ? "libérée" : c.cautionPosee ? "empreinte posée" : "à poser au retrait"}</strong>
              </div>
              <div className="dc-contrat-sig">
                <small>Signature de la cliente</small>
                {c.signature ? <img src={c.signature} alt="Signature" /> : <SignatureDessin />}
              </div>
              <div className="dc-detail-actions">
                {c.statut === "a_enlever" && (
                  <button type="button" className="dc-valider" onClick={() => changer(c.n, { statut: "en_cours", cautionPosee: true }, c.cautionPosee ? "Article remis à la cliente" : `Article remis · empreinte de ${euros(c.caution)} posée`)}>
                    {c.cautionPosee ? "Remettre l'article" : "Poser la caution · remettre"}
                  </button>
                )}
                {c.statut === "en_cours" && <button type="button" className="dc-valider" onClick={() => changer(c.n, { statut: "rendu" }, "Retour enregistré · caution libérée")}>Enregistrer le retour</button>}
                <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, toast: "Contrat PDF renvoyé par e-mail" }))}>Renvoyer le PDF</button>
              </div>
            </div>
          ) : <p className="dc-detail-vide">Touchez un contrat pour l&apos;ouvrir.</p>}
        </div>
      </div>
    </div>
  );
}

/* ───────── Vue « Cuisine » : l'écran cuisine (volets, réglages, jour / nuit) ───────── */
const COULEUR_MODE: Record<string, string> = { "Sur place": "#3b82f6", "À emporter": "#f59e0b", "Livraison": "#8b5cf6" };

function VueCuisine({ e, maj }: { e: Etat; maj: Maj }) {
  const k = e.cuisine;
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setMaintenant(Date.now()), 15000); return () => clearInterval(i); }, []);
  const majC = (patch: Partial<Etat["cuisine"]>) => maj(x => ({ ...x, cuisine: { ...x.cuisine, ...patch } }));
  const statut = (n: number, s: StatutCommande, toast?: string) => maj(x => ({ ...x, toast: toast ?? x.toast, commandes: x.commandes.map(c => (c.n === n ? { ...c, statut: s, nouveau: false } : c)) }));
  const nouvelles = e.commandes.filter(c => c.statut === "nouvelle");
  const enCuisine = e.commandes.filter(c => c.statut === "cuisine").sort((a, b) => a.creeA - b.creeA);
  const pretes = e.commandes.filter(c => c.statut === "prete");
  const heure = new Date(maintenant).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  const carte = (c: Commande, action: ReactNode) => {
    const min = Math.max(0, Math.floor((maintenant - c.creeA) / 60000));
    const couleur = COULEUR_MODE[c.mode] ?? "#6b7280";
    const urgence = c.statut === "cuisine" && min >= 15;
    return (
      <div key={c.n} className={`dc-bon ${c.nouveau ? "nouveau" : ""} ${urgence ? "urgence" : ""}`} style={{ ["--mode" as string]: urgence ? "#ef4444" : couleur }}>
        <div className="dc-bon-tete">
          <span className="dc-bon-mode">{c.mode === "Sur place" ? "🍽" : c.mode === "Livraison" ? "🛵" : "🛍"}</span>
          <strong>{c.nom}</strong>
          <span className="dc-bon-num">#{c.n}</span>
          <span className="dc-bon-min">⏱ {min}′</span>
        </div>
        <ul>
          {c.lignes.map((l, i) => {
            const cle = `${c.n}-${i}`;
            const fait = k.faits.includes(cle);
            const ingr = k.details ? l.compo ?? [] : [];
            return (
              <li key={cle} className={fait ? "fait" : ""} onClick={k.coches ? () => majC({ faits: fait ? k.faits.filter(f => f !== cle) : [...k.faits, cle] }) : undefined}>
                <span className="dc-bon-qte">{l.qte}</span>
                <span className="dc-bon-plat">
                  {l.nom}
                  {(l.sans?.length || ingr.length > 0) && (
                    <span className="dc-bon-compo">
                      {(k.details ? ingr : []).filter(i2 => !l.sans?.includes(i2)).join(" · ")}
                      {l.sans?.map(s => <b key={s}>SANS <s>{s}</s></b>)}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="dc-bon-pied"><small>{c.canal}</small>{action}</div>
      </div>
    );
  };

  const volet = (type: "nouvelles" | "pretes") => {
    const liste = type === "nouvelles" ? nouvelles : pretes;
    return (
      <div className={`dc-volet dc-volet-${type}`}>
        <div className="dc-volet-tete">
          <strong>{type === "nouvelles" ? "Nouvelles commandes" : "Prêtes à remettre"}</strong>
          <button type="button" className="dc-x" aria-label="Fermer le volet" onClick={() => majC({ volet: null })}>×</button>
        </div>
        <div className="dc-volet-liste">
          {liste.length === 0 && <p className="dc-detail-vide">{type === "nouvelles" ? "Aucune nouvelle commande." : "Aucune commande prête."}</p>}
          {liste.map(c => carte(c, type === "nouvelles"
            ? <button type="button" className="dc-bon-btn orange" onClick={() => statut(c.n, "cuisine", `#${c.n} envoyée en cuisine`)}>Envoyer en cuisine</button>
            : <button type="button" className="dc-bon-btn vert" onClick={() => maj(x => ({ ...x, toast: `#${c.n} remise au client ✓`, commandes: x.commandes.filter(y => y.n !== c.n) }))}>Remise au client ✓</button>))}
        </div>
      </div>
    );
  };

  const btnPret = (c: Commande) => <button type="button" className="dc-bon-btn" onClick={() => statut(c.n, "prete", `#${c.n} prête — le client est prévenu`)}>Prête ✓</button>;

  return (
    <div className={`dc-cuisine t-${k.theme}`} style={{ ["--zoom" as string]: String(k.zoom) }}>
      <div className="dc-cuisine-haut">
        <span className="dc-cuisine-compte">🍳 {enCuisine.length}</span>
        <span className="dc-cuisine-attente">Attente ≈ {10 + enCuisine.length * 3} min</span>
        <span className="dc-cuisine-heure">{heure}</span>
        <button type="button" className={k.pause ? "rouge" : ""} title="Mettre la borne en pause" onClick={() => majC({ pause: !k.pause })}>{k.pause ? "▶" : "⏸"}</button>
        <button type="button" className={k.son ? "actif" : ""} title="Son" onClick={() => majC({ son: !k.son })}>{k.son ? "🔔" : "🔕"}</button>
        <button type="button" className={k.details ? "" : "actif"} title="Détails des plats" onClick={() => majC({ details: !k.details })}>{k.details ? "☰" : "—"}</button>
        <button type="button" className={k.coches ? "actif" : ""} title="Coches des plats" onClick={() => majC({ coches: !k.coches })}>☑</button>
        <span className="dc-cuisine-zoom">
          <button type="button" aria-label="Réduire" disabled={k.zoom <= 0.8} onClick={() => majC({ zoom: Math.max(0.8, Math.round((k.zoom - 0.1) * 10) / 10) })}>A−</button>
          <small>{Math.round(k.zoom * 100)}%</small>
          <button type="button" aria-label="Agrandir" disabled={k.zoom >= 1.3} onClick={() => majC({ zoom: Math.min(1.3, Math.round((k.zoom + 0.1) * 10) / 10) })}>A+</button>
        </span>
        <button type="button" className={k.reglages ? "actif" : ""} title="Disposition de l'écran" onClick={() => majC({ reglages: !k.reglages })}>⚙</button>
        <button type="button" title="Mode jour / nuit" onClick={() => majC({ theme: k.theme === "nuit" ? "jour" : "nuit" })}>{k.theme === "nuit" ? "☀" : "🌙"}</button>
      </div>
      {k.pause && <div className="dc-cuisine-pause">⏸ Borne en pause — les clients ne peuvent plus commander</div>}
      {k.reglages && (
        <div className="dc-cuisine-reglages">
          <strong>Disposition de cet écran</strong>
          {([["volets", "Volets", "Nouvelles à gauche, prêtes à droite"], ["colonnes", "Colonnes", "Nouvelles · En cuisine · Prêtes"], ["classique", "Classique", "Seulement les commandes en cuisine"]] as const).map(([v, nom, txt]) => (
            <button key={v} type="button" className={k.dispo === v ? "actif" : ""} onClick={() => majC({ dispo: v, reglages: false, volet: null })}><b>{nom}</b><small>{txt}</small></button>
          ))}
        </div>
      )}

      {k.dispo === "colonnes" ? (
        <div className="dc-cuisine-colonnes">
          {([["Nouvelles", "#f59e0b", nouvelles, (c: Commande) => <button type="button" className="dc-bon-btn orange" onClick={() => statut(c.n, "cuisine")}>En cuisine</button>],
            ["En cuisine", "#3b82f6", enCuisine, btnPret],
            ["Prêtes", "#10b981", pretes, (c: Commande) => <button type="button" className="dc-bon-btn vert" onClick={() => maj(x => ({ ...x, commandes: x.commandes.filter(y => y.n !== c.n) }))}>Remise ✓</button>]] as const).map(([titre, coul, liste, act]) => (
            <div key={titre} className="dc-cuisine-col">
              <span className="dc-cuisine-col-titre" style={{ color: coul }}>{titre} · {liste.length}</span>
              <div className="dc-cuisine-col-liste">{liste.map(c => carte(c, act(c)))}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className={`dc-cuisine-centre ${k.dispo === "volets" ? "avec-volets" : ""}`}>
          {enCuisine.length === 0
            ? <div className="dc-cuisine-vide">✅<span>Aucune commande en cours</span></div>
            : <div className="dc-cuisine-grille">{enCuisine.map(c => carte(c, btnPret(c)))}</div>}
        </div>
      )}

      {k.dispo === "volets" && (
        <>
          <button type="button" className="dc-onglet-volet gauche" onClick={() => majC({ volet: k.volet === "nouvelles" ? null : "nouvelles" })}>
            <span>Nouvelles</span>{nouvelles.length > 0 && <i>{nouvelles.length}</i>}
          </button>
          <button type="button" className="dc-onglet-volet droite" onClick={() => majC({ volet: k.volet === "pretes" ? null : "pretes" })}>
            <span>Prêtes</span>{pretes.length > 0 && <i>{pretes.length}</i>}
          </button>
          {k.volet && volet(k.volet)}
        </>
      )}
    </div>
  );
}

/* ───────── Vue « Back-office » : le tableau de bord ───────── */
const FRACTION_JOUR = 0.6;
const COUPURE_JOUR = 8;

function TableauDeBord({ e, maj }: { e: Etat; maj: Maj }) {
  const b = e.univers === "boutique";
  const p = e.periode;
  const pl = plage(p, e.decalage);
  const plPrec = plage(p, e.decalage - 1);

  // Chiffres pseudo-aléatoires stables par période ; aujourd'hui = les vraies ventes de la démo.
  const donnees = (dec: number) => {
    const r = alea(`${e.univers}-${p}-${dec}`);
    const jourMoyen = b ? 520 : 1350;
    const nbJours = p === "jour" ? 1 : p === "semaine" ? 7 : p === "mois" ? 30 : 365;
    let ca = jourMoyen * nbJours * (0.8 + r() * 0.45);
    const panier = b ? 62 + r() * 30 : 15.5 + r() * 4;
    let tx = Math.round(ca / panier);
    // Aujourd'hui : journée en cours (≈ 60 % faits) + les ventes encaissées dans la démo.
    const enCours = p === "jour" && dec === 0;
    if (enCours) { ca = ca * FRACTION_JOUR + e.ventes.reduce((s, v) => s + v.total, 0); tx = Math.round(tx * FRACTION_JOUR) + e.ventes.length; }
    const nbBarres = p === "jour" ? 12 : p === "semaine" ? 7 : p === "mois" ? 30 : 12;
    const barres = Array.from({ length: nbBarres }, (_, i) => {
      const forme = p === "jour" ? (b ? [0.4, 0.7, 0.9, 0.8, 0.5, 0.6, 1, 0.9, 0.7, 0.5, 0.3, 0.2][i] : [0.3, 1, 0.9, 0.5, 0.2, 0.15, 0.2, 0.5, 0.95, 0.85, 0.5, 0.25][i]) : p === "semaine" ? [0.6, 0.55, 0.65, 0.75, 0.9, 1, 0.7][i] : 0.55 + r() * 0.45;
      return enCours && i >= COUPURE_JOUR ? 0 : forme * (0.85 + r() * 0.3);
    });
    return { ca, tx, panier: tx ? ca / tx : 0, marge: ca * (b ? 0.71 : 0.64), barres };
  };
  const d = donnees(e.decalage);
  // Le jour en cours se compare à la veille à la même heure.
  const dpBrut = donnees(e.decalage - 1);
  const dp = p === "jour" && e.decalage === 0 ? { ...dpBrut, ca: dpBrut.ca * FRACTION_JOUR, tx: Math.round(dpBrut.tx * FRACTION_JOUR), marge: dpBrut.marge * FRACTION_JOUR } : dpBrut;
  const varPct = (a: number, z: number) => (z ? Math.round(((a - z) / z) * 100) : null);
  const libBarre = (i: number) => p === "jour" ? `${(b ? 10 : 11) + i}h` : p === "semaine" ? ["L", "M", "M", "J", "V", "S", "D"][i] : p === "mois" ? (i % 5 === 0 ? String(i + 1) : "") : ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][i];
  const max = Math.max(...d.barres, ...dp.barres);
  const repart = b ? [["Carte", 58], ["Espèces", 17], ["Lien / QR", 12], ["Locations", 13]] : [["Carte", 46], ["Borne", 27], ["Espèces", 15], ["En ligne", 12]];
  const r = alea(`${e.univers}-top-${p}-${e.decalage}`);
  const top = catalogue(e.univers).slice(0, 8).map(x => ({ nom: x.nom, img: x.img, qte: Math.round((p === "jour" ? 6 : p === "semaine" ? 35 : p === "mois" ? 140 : 1500) * (0.3 + r())) })).sort((a, z) => z.qte - a.qte).slice(0, 5);
  const kpi = (label: string, valeur: string, v: number | null, icone: ReactNode, coul: string) => (
    <div className="dc-kpi-bo">
      <span className="dc-kpi-icone" style={{ color: coul, background: `color-mix(in srgb, ${coul} 14%, transparent)` }}>{icone}</span>
      <div>
        <small>{label}</small>
        <strong>{valeur}</strong>
        <span className={v === null ? "" : v >= 0 ? "hausse" : "baisse"}>{v === null ? "—" : `${v >= 0 ? "▲" : "▼"} ${Math.abs(v)} %`} <em>vs {p === "jour" ? (e.decalage === 0 ? "hier même heure" : "veille") : p === "semaine" ? "sem. préc." : p === "mois" ? "mois préc." : "année préc."}</em></span>
      </div>
    </div>
  );

  return (
    <div className="dc-page dc-page-defile">
      <div className="dc-page-tete">
        <div><h3>Bonjour, {b ? "Shahida" : "PK Metz"} 👋</h3><small>Voici l&apos;activité de votre {b ? "boutique" : "restaurant"}</small></div>
        <button type="button" className="dc-btn-contour" onClick={() => maj(x => ({ ...x, toast: "Rapport détaillé exporté (PDF / Excel)" }))}>Rapports détaillés</button>
      </div>
      <BarrePeriode periodes={[{ k: "jour" as Periode, nom: "Jour" }, { k: "semaine", nom: "Semaine" }, { k: "mois", nom: "Mois" }, { k: "annee", nom: "Année" }]} actuelle={p} decalage={e.decalage} titre={pl.titre}
        onPeriode={x => maj(y => ({ ...y, periode: x, decalage: 0 }))} onDecalage={x => maj(y => ({ ...y, decalage: x }))} />
      <div className="dc-kpis-bo">
        {kpi("Chiffre d'affaires", euros(d.ca), varPct(d.ca, dp.ca), <Ic><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></Ic>, "#0E8C76")}
        {kpi("Transactions", String(d.tx), varPct(d.tx, dp.tx), <Ic><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" /></Ic>, "#3b82f6")}
        {kpi("Panier moyen", euros(d.panier), varPct(d.panier, dp.panier), <Ic><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></Ic>, "#f59e0b")}
        {kpi("Marge brute", euros(d.marge), varPct(d.marge, dp.marge), <Ic><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></Ic>, "#8b5cf6")}
      </div>
      <div className="dc-bo-grille">
        <div className="dc-carte-bo dc-bo-large">
          <div className="dc-carte-bo-tete"><strong>Évolution des ventes</strong><small><i className="actuel" />{pl.titre.split(" · ")[0]} <i className="prec" />{plPrec.titre.split(" · ")[0]}</small></div>
          <div className="dc-barres2">
            {d.barres.map((h, i) => (
              <span key={`${p}-${e.decalage}-${i}`} className="dc-barre2">
                <i className="prec" style={{ height: `${(dp.barres[i] / max) * 100}%` }} />
                <i className="actuel" style={{ height: `${(h / max) * 100}%` }} />
                <em>{libBarre(i)}</em>
              </span>
            ))}
          </div>
        </div>
        <div className="dc-carte-bo">
          <div className="dc-carte-bo-tete"><strong>Répartition des ventes</strong></div>
          <ul className="dc-repart">
            {repart.map(([nom, pct], i) => (
              <li key={nom as string}><span>{nom}</span><span className="dc-repart-barre"><i style={{ width: `${pct}%`, background: ["#0E8C76", "#3b82f6", "#f59e0b", "#8b5cf6"][i] }} /></span><b>{pct} %</b></li>
            ))}
          </ul>
        </div>
        <div className="dc-carte-bo">
          <div className="dc-carte-bo-tete"><strong>Top produits</strong></div>
          <ul className="dc-top">
            {top.map((x, i) => <li key={x.nom}><span className="dc-top-rang">{i + 1}</span><img src={x.img} alt="" /><span>{x.nom}</span><b>{x.qte}</b></li>)}
          </ul>
        </div>
        <div className="dc-carte-bo">
          <div className="dc-carte-bo-tete"><strong>Alertes</strong></div>
          <ul className="dc-alertes">
            {b ? (
              <>
                <li><i className="orange" />{e.contrats.filter(c => c.du === 0 && c.statut === "a_enlever").length} enlèvement(s) aujourd&apos;hui</li>
                <li><i className="rouge" />Stock faible · Babouches argentées</li>
                <li><i className="orange" />Paiement en attente · lien envoyé</li>
              </>
            ) : (
              <>
                <li><i className="rouge" />Stock faible · Pain kebab (12)</li>
                <li><i className="orange" />Frites surgelées · 2 cartons</li>
                <li><i className="vert" />Commande fournisseur envoyée</li>
              </>
            )}
          </ul>
        </div>
        <div className="dc-carte-bo">
          <div className="dc-carte-bo-tete"><strong>Activités récentes</strong></div>
          <ul className="dc-activites">
            {[...e.ventes].reverse().slice(0, 4).map(v => <li key={v.n}><span>Vente n° {String(v.n).padStart(6, "0")}{v.client ? ` · ${v.client}` : ""}</span><b>{euros(v.total)}</b><small>{v.heure}</small></li>)}
          </ul>
        </div>
        <div className="dc-carte-bo">
          <div className="dc-carte-bo-tete"><strong>Raccourcis</strong></div>
          <div className="dc-raccourcis">
            <button type="button" onClick={() => maj(x => ({ ...x, vue: "caisse" }))}>🛒 Nouvelle vente</button>
            <button type="button" onClick={() => maj(x => ({ ...x, toast: "Fiche produit : photos, variantes, stock" }))}>➕ Ajouter un produit</button>
            <button type="button" onClick={() => maj(x => ({ ...x, toast: b ? "Stock et réassort" : "Stock d'ingrédients et commandes fournisseur" }))}>📦 Gestion des stocks</button>
            <button type="button" onClick={() => maj(x => ({ ...x, toast: "Clôtures Z, TVA et exports comptables" }))}>📊 Clôtures & compta</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════ ÉCRAN CLIENT ═════════════════ */
export function EcranClient({ e, maj, apercu = false }: { e: Etat; maj: Maj; apercu?: boolean }) {
  const u = e.univers;
  const t = totaux(e);
  const logo = u === "restaurant" ? LOGO_PK : LOGO_SHAHIDA;

  let vue: ReactNode;
  if (e.etape === "signature") vue = <SignatureClient maj={maj} nom={e.client?.nom ?? "Cliente"} />;
  else if (e.etape === "caution") vue = (
    <div className="dc-e-centre">
      <span className="dc-e-carte"><Ic taille="2.4em"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></Ic></span>
      <small className="dc-e-sur">Caution de garantie</small>
      <strong className="dc-e-grand">Présentez votre carte</strong>
      <span className="dc-e-total-merci">{euros(t.cautionMaintenant)}</span>
      <small>Empreinte bancaire : le montant est bloqué, pas débité.</small>
    </div>
  );
  else if (e.etape === "fini" && e.dernier) vue = (
    <div className="dc-e-centre">
      <img src={logo} alt="" className="dc-e-logo-petit" />
      <span className="dc-e-merci-coche">✓</span>
      <strong className="dc-e-grand">Merci pour votre {u === "restaurant" ? "commande" : "achat"} !</strong>
      <span className="dc-e-total-merci">{euros(e.dernier.total)}</span>
      <small>{u === "restaurant" ? `Commande n° ${e.dernier.n} en préparation${e.client ? ` · +${Math.round(e.dernier.total)} pts fidélité` : ""}` : e.dernierALocation ? "Votre contrat signé vous a été envoyé par e-mail" : "Merci, à bientôt !"}</small>
    </div>
  );
  else if (e.etape === "tpe") vue = (
    <div className="dc-e-centre">
      <span className="dc-e-carte"><Ic taille="2.4em"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></Ic></span>
      <strong className="dc-e-grand">Présentez votre carte</strong>
      <span className="dc-e-total-merci">{euros(t.aEncaisser)}</span>
      <small>sur le terminal de paiement</small>
    </div>
  );
  else if (e.etape === "lien") vue = (
    <div className="dc-e-centre">
      <FauxQr />
      <strong className="dc-e-moyen">Scannez pour payer {euros(t.aEncaisser)}</strong>
      <small>Carte, Apple Pay ou Google Pay</small>
    </div>
  );
  else if (e.resa) vue = (
    <div className="dc-e-resa">
      <img src={e.resa.p.img} alt="" />
      <div>
        <small className="dc-e-sur">Réservation en cours</small>
        <strong className="dc-e-moyen">{e.resa.p.nom}</strong>
        <dl>
          <dt>Du</dt><dd>{e.resa.du !== null ? jourLong(e.resa.du) : "—"}</dd>
          <dt>Au</dt><dd>{e.resa.au !== null ? jourLong(e.resa.au) : "—"}</dd>
          <dt>Durée</dt><dd>{e.resa.du !== null && e.resa.au !== null ? duree(e.resa.du, e.resa.au) : "—"}</dd>
          <dt>Location</dt><dd>{euros(e.resa.p.prix)}</dd>
          <dt>Acompte</dt><dd>{euros(e.resa.p.prix * e.resa.acomptePct / 100)} aujourd&apos;hui</dd>
          <dt>Caution</dt><dd>{euros(e.resa.caution)} · {e.resa.cautionMode === "maintenant" ? "empreinte maintenant" : "au retrait"}</dd>
        </dl>
      </div>
    </div>
  );
  else if (e.modale?.type === "client" && e.modale.creation) vue = (
    <div className="dc-e-centre">
      <img src={logo} alt="" className="dc-e-logo-petit" />
      <strong className="dc-e-moyen">Vos coordonnées</strong>
      <small>Le vendeur crée votre compte client : ticket et contrat par e-mail, fidélité.</small>
    </div>
  );
  else if (e.ticket.length > 0) vue = (
    <div className="dc-e-panier">
      <img src={logo} alt="" className="dc-e-logo-coin" />
      <div className="dc-e-lignes">
        {e.client && <span className="dc-e-bonjour">Bonjour {e.client.nom.split(" ")[0]} 👋</span>}
        {e.ticket.map(l => (
          <div key={l.uid} className="dc-e-ligne">
            <img src={l.p.img} alt="" />
            <div>
              <strong>{l.p.nom}</strong>
              <small>{sousTitreLigne(l)}</small>
              <Sans liste={l.sans} />
            </div>
            <span>{remiseLigne(l) > 0 && <s>{euros(brutLigne(l))}</s>}{euros(netLigne(l))}</span>
          </div>
        ))}
      </div>
      <div className="dc-e-totaux">
        {(t.remise > 0 || t.aLocation) && <div><span>Articles</span><span>{euros(t.brut)}</span></div>}
        {t.remise > 0 && <div className="dc-e-remise"><span>Remise(s)</span><span>−{euros(t.remise)}</span></div>}
        {t.aLocation && (
          <>
            {t.cautionMaintenant + t.cautionRetrait > 0 && <div><span>Caution(s)</span><span>{euros(t.cautionMaintenant + t.cautionRetrait)}</span></div>}
            {t.reste > 0 && <div><span>Reste à l&apos;enlèvement</span><span>{euros(t.reste)}</span></div>}
          </>
        )}
        <div className="dc-e-total"><span>{t.reste > 0 ? "À payer aujourd'hui" : "Total"}</span><strong>{euros(t.aEncaisser)}</strong></div>
      </div>
    </div>
  );
  else vue = (
    <div className="dc-e-centre dc-e-accueil">
      <img src={logo} alt={u === "restaurant" ? "Le Palais du Kebab" : "Shahida Collection"} className="dc-e-logo" />
      <strong className="dc-e-moyen">Bienvenue !</strong>
    </div>
  );

  return <div className={`dc-e u-${u}`} aria-hidden={apercu || undefined}>{vue}</div>;
}

/* Signature du contrat, du doigt (ou à la souris), sur l'écran client. */
function SignatureClient({ maj, nom }: { maj: Maj; nom: string }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const dessine = useRef(false);
  const [vide, setVide] = useState(true);
  const [alerte, setAlerte] = useState(false);

  const ctx = () => {
    const c = toile.current!.getContext("2d")!;
    c.lineWidth = 7; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#1d2b4f";
    return c;
  };
  const point = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const c = toile.current!; const r = c.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * c.width, y: ((ev.clientY - r.top) / r.height) * c.height };
  };
  const debut = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    ev.currentTarget.setPointerCapture(ev.pointerId);
    dessine.current = true;
    const c = ctx(); const p = point(ev);
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 0.1, p.y); c.stroke();
    setVide(false); setAlerte(false);
  };
  const bouge = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dessine.current) return;
    const c = ctx(); const p = point(ev);
    c.lineTo(p.x, p.y); c.stroke();
  };
  const fin = () => { dessine.current = false; };
  const effacer = () => { const c = toile.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setVide(true); };
  const valider = () => {
    if (vide) { setAlerte(true); return; }
    const url = toile.current!.toDataURL("image/png");
    maj(x => ({ ...x, signature: url, etape: "paiement" }));
  };

  return (
    <div className="dc-e-sig">
      <strong className="dc-e-moyen">Signature du contrat de location</strong>
      <small>{nom} · en signant, vous acceptez les conditions de location et la caution.</small>
      <span className="dc-e-sig-aide">Signez du doigt dans le cadre ci-dessous</span>
      <canvas ref={toile} width={900} height={320} onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} className={alerte ? "alerte" : ""} aria-label="Zone de signature" />
      <div className="dc-e-sig-actions">
        <button type="button" onClick={effacer}>Effacer</button>
        <button type="button" className="dc-e-sig-ok" onClick={valider}>Valider ma signature</button>
      </div>
    </div>
  );
}

/* ═════════════════ FENÊTRE DE DÉMO ═════════════════ */
function PosteDemo({ univers, depart }: { univers: Univers; depart: Depart }) {
  const [e, setE] = useState<Etat>(() => etatInitial(univers, depart));
  const maj = useCallback<Maj>(f => setE(f), []);
  const clientRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!e.toast) return;
    const id = setTimeout(() => setE(x => ({ ...x, toast: null })), 2600);
    return () => clearTimeout(id);
  }, [e.toast]);

  // Sur petit écran, l'écran client est sous la caisse : on y descend quand il faut agir.
  useEffect(() => {
    if (e.etape !== "signature" && e.etape !== "lien") return;
    if (!window.matchMedia("(max-width: 900px)").matches) return;
    clientRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [e.etape]);

  const astuce = e.etape === "signature" ? "À vous : signez ici, comme le ferait la cliente."
    : e.etape === "caution" ? "La cliente présente sa carte : l'empreinte de caution est posée."
    : e.vue === "cuisine" ? "Touchez les volets « Nouvelles » et « Prêtes », ou ⚙ pour changer la disposition."
    : e.vue === "backoffice" ? "Changez de période (jour, semaine…) et naviguez avec ‹ ›."
    : e.vue === "locations" ? "Filtrez par jour, semaine ou mois ; touchez un contrat pour l'ouvrir."
    : e.univers === "boutique" ? "Astuce : touchez une tenue « Location » pour choisir les dates — l'écran client suit en direct."
    : "Astuce : touchez un plat pour retirer des ingrédients, puis Valider — l'écran client suit en direct.";

  return (
    <div className="dc-scene">
      <div className="dc-poste">
        <span className="dc-etiquette"><i />Écran caisse · côté vendeur</span>
        <div className="dc-cadre-caisse"><div className="dc-ecran-caisse"><EcranCaisse e={e} maj={maj} /></div></div>
      </div>
      <div className="dc-poste dc-poste-client" ref={clientRef}>
        <span className="dc-etiquette"><i className={e.etape === "signature" || e.etape === "lien" || e.etape === "caution" ? "clignote" : ""} />Écran client · face au client</span>
        <div className="dc-cadre-client"><div className="dc-ecran-client"><EcranClient e={e} maj={maj} /></div></div>
        <div className="dc-pied-client" />
        <p className="dc-astuce">{astuce}</p>
      </div>
    </div>
  );
}

/** Fenêtre de démo contrôlée par le parent (hero, rangée d'atouts). */
export function FenetreDemoCaisse({ univers, depart = {}, onFermer, onUnivers }: { univers: Univers; depart?: Depart; onFermer: () => void; onUnivers: (u: Univers) => void }) {
  const fermerRef = useRef<HTMLButtonElement>(null);
  const [session, setSession] = useState(0);
  const [dep, setDep] = useState<Depart>(depart);

  useEffect(() => {
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fermerRef.current?.focus();
    const touche = (ev: KeyboardEvent) => { if (ev.key === "Escape") onFermer(); };
    window.addEventListener("keydown", touche);
    return () => { document.body.style.overflow = avant; window.removeEventListener("keydown", touche); };
  }, [onFermer]);

  const choisir = (x: Univers) => { setDep({}); setSession(s => s + 1); onUnivers(x); };

  return createPortal(
    <div className="db-voile dc-voile" onClick={onFermer}>
      <div className="dc-boite" role="dialog" aria-modal="true" aria-label="Démo de la caisse CaissePlus" onClick={ev => ev.stopPropagation()}>
        <div className="db-haut dc-haut">
          <div className="db-onglets" role="tablist" aria-label="Type de commerce">
            {(["restaurant", "boutique"] as Univers[]).map(x => (
              <button key={x} type="button" role="tab" aria-selected={univers === x} className={univers === x ? "actif" : ""} onClick={() => choisir(x)}>
                {x === "restaurant" ? <>Restaurant<span className="dc-onglet-detail"> · Le Palais du Kebab</span></> : <>Boutique<span className="dc-onglet-detail"> · Shahida Collection</span></>}
              </button>
            ))}
          </div>
          <button ref={fermerRef} type="button" className="db-fermer" onClick={onFermer} aria-label="Fermer la démo">×</button>
        </div>
        <PosteDemo key={`${univers}-${session}`} univers={univers} depart={dep} />
        <p className="db-note">Démo interactive · aucune vente réelle n&apos;est enregistrée</p>
      </div>
    </div>,
    document.body,
  );
}
