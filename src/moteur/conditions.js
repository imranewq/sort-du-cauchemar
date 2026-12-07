/* =====================================================================
   CONDITIONS
   Syntaxe : atomes reliés par « & » (et), « / » (ou), « ! » (non) et
   parenthèses. « & » est prioritaire sur « / ».
   Atomes : flag:x  aff:courage>=4  compte:mensonge>=2  rel:Sunny>=10
            statut:Cassie=mort  orig:peripherie  genre:femme
            cauchemar:col  top:courage  aspect:id  atag:equipe  rang:saint
            rangmin:maitre  nature:divin
            famille:ombre  defaut:lievre  dtag:peur
            blessure:bras_casse  blessure:nombre>=2
   ===================================================================== */
import { AFFINITES, STATUTS, ID_RANGS, ORIGINES, GENRES, FAMILLES, ENTRAVES } from './constantes.js';

const cache = new Map();
const COMP = /^([^<>=]+)(>=|<=|>|<|=)(-?\d+)$/;

/* Analyse une condition en arbre. Renvoie { arbre, erreurs }. */
export function compilerCond(cond) {
  if (cache.has(cond)) return cache.get(cond);
  const erreurs = [];
  const toks = (cond.match(/\(|\)|&|\/|!|[^\s()&\/!]+/g) || []);
  let i = 0;
  const ou = () => { let g = et(); while (toks[i] === '/') { i++; g = { t: 'ou', a: g, b: et() }; } return g; };
  const et = () => { let g = un(); while (toks[i] === '&') { i++; g = { t: 'et', a: g, b: un() }; } return g; };
  const un = () => {
    const t = toks[i++];
    if (t === '!') return { t: 'non', a: un() };
    if (t === '(') { const v = ou(); if (toks[i] !== ')') erreurs.push('parenthèse non fermée'); i++; return v; }
    if (t === undefined || t === ')' || t === '&' || t === '/') { erreurs.push('condition incomplète'); return { t: 'faux' }; }
    return atome(t, erreurs);
  };
  const arbre = toks.length ? ou() : { t: 'vrai' };
  if (i < toks.length) erreurs.push('élément en trop : « ' + toks.slice(i).join(' ') + ' »');
  const r = { arbre, erreurs };
  cache.set(cond, r);
  return r;
}

function atome(t, erreurs) {
  const k = t.indexOf(':');
  if (k < 0) { erreurs.push('atome sans « : » : « ' + t + ' »'); return { t: 'faux' }; }
  const type = t.slice(0, k), v = t.slice(k + 1);
  const num = v.match(COMP);
  const a = { t: 'atome', type, v, src: t };
  switch (type) {
    case 'flag': case 'cauchemar': case 'aspect': case 'atag': case 'defaut':
      if (!/^\w+$/.test(v)) erreurs.push('nom invalide : « ' + t + ' »');
      break;
    case 'famille': if (!(v in FAMILLES)) erreurs.push('famille d’Aspect inconnue : « ' + v + ' »'); break;
    case 'dtag': if (!(v in ENTRAVES)) erreurs.push('entrave de Défaut inconnue : « ' + v + ' »'); break;
    case 'blessure':
      if (num) { if (num[1] !== 'nombre') erreurs.push('comparaison de blessures invalide : « ' + t + ' » (attendu blessure:nombre>=N)'); a.cle = num[1]; a.op = num[2]; a.n = +num[3]; }
      else if (!/^\w+$/.test(v)) erreurs.push('nom de blessure invalide : « ' + t + ' »');
      break;
    case 'aff': case 'compte': case 'rel':
      if (!num) { erreurs.push('comparaison invalide : « ' + t + ' »'); break; }
      a.cle = num[1]; a.op = num[2]; a.n = +num[3];
      if (type === 'aff' && !AFFINITES.includes(a.cle)) erreurs.push('affinité inconnue : « ' + a.cle + ' »');
      break;
    case 'statut': {
      const [n, st] = v.split('=');
      if (!n || !STATUTS.includes(st)) erreurs.push('statut invalide : « ' + t + ' »');
      a.cle = n; a.statut = st; break;
    }
    case 'orig': if (!(v in ORIGINES)) erreurs.push('origine inconnue : « ' + v + ' »'); break;
    case 'genre': if (!(v in GENRES)) erreurs.push('genre inconnu : « ' + v + ' »'); break;
    case 'top': if (!AFFINITES.includes(v)) erreurs.push('affinité inconnue : « ' + v + ' »'); break;
    case 'rang': case 'rangmin': if (!ID_RANGS.includes(v)) erreurs.push('rang inconnu : « ' + v + ' »'); break;
    case 'nature': if (!['ordinaire', 'rare', 'divin'].includes(v)) erreurs.push('nature inconnue : « ' + v + ' »'); break;
    default: erreurs.push('type de condition inconnu : « ' + type + ' »'); return { t: 'faux' };
  }
  return a;
}

const comparer = (a, op, b) => op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : op === '<' ? a < b : a === b;

/* Les deux affinités les plus hautes (ordre stable) */
export const topAffinites = s => AFFINITES.slice().sort((a, b) => (s.affinites[b] - s.affinites[a]) || (AFFINITES.indexOf(a) - AFFINITES.indexOf(b)));

function evaluer(s, n, donnees) {
  switch (n.t) {
    case 'vrai': return true;
    case 'faux': return false;
    case 'non': return !evaluer(s, n.a, donnees);
    case 'et': return evaluer(s, n.a, donnees) && evaluer(s, n.b, donnees);
    case 'ou': return evaluer(s, n.a, donnees) || evaluer(s, n.b, donnees);
  }
  switch (n.type) {
    case 'flag': return !!s.flags[n.v];
    case 'aff': return comparer(s.affinites[n.cle] || 0, n.op, n.n);
    case 'compte': return comparer(s.compteurs[n.cle] || 0, n.op, n.n);
    case 'rel': return comparer((s.relations[n.cle] || {}).score || 0, n.op, n.n);
    case 'statut': return ((s.relations[n.cle] || {}).statut || 'inconnu') === n.statut;
    case 'orig': return s.identite.origine === n.v;
    case 'genre': return s.identite.genre === n.v;
    case 'cauchemar': return !!s.flags['cauchemar_' + n.v];
    case 'top': return topAffinites(s).slice(0, 2).includes(n.v);
    case 'aspect': return !!s.aspect && s.aspect.id === n.v;
    case 'atag': {
      const a = s.aspect && donnees && donnees.aspects[s.aspect.id];
      return !!a && (a.tags || '').split(' ').includes(n.v);
    }
    case 'rang': return s.rang === n.v;
    case 'rangmin': return ID_RANGS.indexOf(s.rang) >= ID_RANGS.indexOf(n.v);
    case 'nature': return !!s.aspect && s.aspect.nature === n.v;
    case 'famille': {
      const a = s.aspect && donnees && donnees.aspects[s.aspect.id];
      return !!a && (a.familles || []).includes(n.v);
    }
    case 'defaut': return s.defaut === n.v;
    case 'dtag': {
      const d = s.defaut && donnees && donnees.defauts[s.defaut];
      return !!d && (d.entraves || []).includes(n.v);
    }
    case 'blessure': {
      const l = s.blessures || [];
      return n.op ? comparer(l.length, n.op, n.n) : l.some(b => b.id === n.v);
    }
  }
  return false;
}

/* Évalue une condition (chaîne vide ou absente = vraie) */
export function evalCond(s, cond, donnees) {
  if (!cond) return true;
  return evaluer(s, compilerCond(cond).arbre, donnees);
}

/* Liste des atomes d'une condition (pour le validateur) */
export function atomesCond(cond) {
  const res = [];
  const parcourir = (n, neg = false) => { if (!n) return; if (n.t === 'atome') res.push(neg ? Object.assign({}, n, { non: true }) : n); else if (n.t === 'non') parcourir(n.a, !neg); else { parcourir(n.a, neg); parcourir(n.b, neg); } };
  if (cond) parcourir(compilerCond(cond).arbre);
  return res;
}
