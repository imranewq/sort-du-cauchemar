/* =====================================================================
   ÉTAT DE LA PARTIE
   ===================================================================== */
import { AFFINITES } from './constantes.js';

export const VERSION_ETAT = 3;

export function nouvelEtat() {
  const aff = {};
  AFFINITES.forEach(a => (aff[a] = 0));
  return {
    version: VERSION_ETAT,
    identite: { nom: '', genre: '', age: 16, origine: '' },
    rang: 'dormeur', cauchemars: 0, vraiNom: null,
    aspect: null,            // { id, nature }
    defaut: null,            // id (ne change jamais)
    souvenirs: [],           // [{ type: souvenir|echo|eclat, nom, description }]
    blessures: [],           // [{ id, nom, description }] blessures nommées
    affinites: aff,          // cachées au joueur
    compteurs: {},           // mensonge, solitude…
    relations: {},           // { Nom: { score, statut, note } }
    divergences: [], flags: {}, vus: [],
    pool: null, poolReste: 0, retour: null, evenements: 0,
    lieuxDecouverts: [], lieu: null, acte: 'prologue',
    scene: null, page: 0, journal: [], historiqueLieux: {},
    nbScenes: 0, choixPrecedent: null, alertes: [], recit: []
  };
}

/* Remet une sauvegarde (ancienne ou nouvelle) dans le format courant */
export function normaliserEtat(e) {
  const base = nouvelEtat();
  const r = Object.assign(base, e || {});
  r.identite = Object.assign(nouvelEtat().identite, r.identite || {});
  r.affinites = Object.assign(nouvelEtat().affinites, r.affinites || {});
  for (const k of ['souvenirs', 'blessures', 'divergences', 'lieuxDecouverts', 'journal', 'vus', 'alertes', 'recit']) if (!Array.isArray(r[k])) r[k] = [];
  for (const k of ['relations', 'flags', 'historiqueLieux', 'compteurs']) if (!r[k] || typeof r[k] !== 'object') r[k] = {};
  r.identite.nom = String(r.identite.nom || '').slice(0, 30);
  r.version = VERSION_ETAT;
  if (typeof r.page !== 'number') r.page = 0;
  return r;
}

export const copier = o => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
