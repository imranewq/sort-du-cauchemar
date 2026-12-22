/* =====================================================================
   ATTRIBUTION DE L'ASPECT ET DU DÉFAUT (fin du Premier Cauchemar)
   Le Défaut suit le même principe : voir plus bas (scoreDefaut).

   Chaque Aspect reçoit un score. On garde le meilleur, avec un léger
   hasard entre les Aspects à 5 % du meilleur score.

   Score d'un Aspect =
     Σ poids.aff[k] × affinité k      (1 par défaut pour les 2 affinités de la paire ;
                                        affinités normalisées, la plus haute valant 18 : ECHELLE)
   + Σ poids.flags[f]                  (si le flag f est posé)
   + Σ poids.compteurs[c] × min(c, 3)
   + Σ poids.traits[t] × trait t       (voir traitsDe, plafonné à 3)
   + poids.bonusCauchemar (3 par défaut) si poids.cauchemar a été traversé
   Un Aspect dont la condition poids.exige est fausse est écarté,
   de même qu'un Aspect lié à un Cauchemar (poids.cauchemar) non traversé
   quand poids.seulCauchemar est vrai.

   Exemple de champ « poids » :
   { aff: { loyaute: 0.5 }, flags: { secret_col: 8 }, traits: { allies: 1, sacrifice: -2 },
     compteurs: { mensonge: 1 }, cauchemar: 'col', exige: 'flag:exploit' }
   ===================================================================== */
import { evalCond } from './conditions.js';

const PLAFOND = 3;
/* Les affinités sont normalisées : la plus haute vaut ECHELLE. Ainsi les
   bonus (flags, traits, Cauchemar) gardent le même poids, que la partie
   ait accumulé 10 ou 40 points d'affinité. */
const ECHELLE = 18;
const facteurAff = s => ECHELLE / Math.max(ECHELLE, ...Object.values(s.affinites || {}));
const plaf = v => Math.max(-PLAFOND, Math.min(PLAFOND, v));

/* Traits de comportement tirés de l'état, utilisés par les poids. */
export function traitsDe(s) {
  const rel = Object.values(s.relations || {});
  const c = s.compteurs || {};
  const allies = rel.filter(r => r.score >= 10 && r.statut !== 'mort').length;
  return {
    allies,
    seul: allies === 0 ? 1 : 0,
    ennemis: rel.filter(r => r.statut === 'ennemi' || (r.score <= -10 && r.statut !== 'mort')).length,
    morts: rel.filter(r => r.statut === 'mort').length,
    exploit: s.flags.exploit ? 1 : 0,
    secret: Object.keys(s.flags).filter(f => /^secret_/.test(f)).length,
    sacrifice: (s.flags.sacrifie ? 1 : 0) + (c.sacrifice || 0),
    trahison: c.trahison || 0,
    mensonge: c.mensonge || 0,
    souvenirs: (s.souvenirs || []).length
  };
}

/* Poids par défaut : 1 pour chaque affinité de la (des) paire(s). */
function poidsAff(a) {
  const w = {};
  for (const p of a.paires) for (const k of p.split('+')) w[k] = Math.max(w[k] || 0, 1);
  return Object.assign(w, (a.poids && a.poids.aff) || {});
}

/* Partie commune aux Aspects et aux Défauts : exige, flags, compteurs,
   traits et Cauchemar traversé. Renvoie null si l'entrée est écartée. */
function scoreCommun(p, s, donnees, traits) {
  if (p.exige && !evalCond(s, p.exige, donnees)) return null;
  const traverse = p.cauchemar && s.flags['cauchemar_' + p.cauchemar];
  if (p.seulCauchemar && !traverse) return null;
  let sc = 0;
  for (const [f, w] of Object.entries(p.flags || {})) if (s.flags[f]) sc += w;
  for (const [c, w] of Object.entries(p.compteurs || {})) sc += w * plaf(s.compteurs[c] || 0);
  for (const [t, w] of Object.entries(p.traits || {})) sc += w * plaf(traits[t] || 0);
  if (traverse) sc += p.bonusCauchemar ?? 3;
  return sc;
}

export function scoreAspect(a, s, donnees, traits = traitsDe(s)) {
  const sc = scoreCommun(a.poids || {}, s, donnees, traits);
  if (sc === null) return null;
  let aff = 0;
  const f = facteurAff(s);
  for (const [k, w] of Object.entries(poidsAff(a))) aff += w * (s.affinites[k] || 0) * f;
  return sc + aff;
}

/* Tous les Aspects possibles, du meilleur score au moins bon. */
export function scoresAspects(s, donnees) {
  const traits = traitsDe(s);
  return Object.values(donnees.aspects)
    .map(a => ({ id: a.id, score: scoreAspect(a, s, donnees, traits) }))
    .filter(x => x.score !== null)
    .sort((x, y) => y.score - x.score);
}

/* Aspect choisi : le meilleur, ou un tirage entre ceux à 5 % du meilleur. */
export function choisirAspect(s, donnees, rng = Math.random) {
  const l = scoresAspects(s, donnees);
  if (!l.length) return Object.keys(donnees.aspects)[0];
  const seuil = l[0].score - Math.max(0.05 * Math.abs(l[0].score), 1e-6);
  const proches = l.filter(x => x.score >= seuil);
  return proches[Math.floor(rng() * proches.length)].id;
}

export function natureAspect(s) {
  const t = traitsDe(s);
  if (t.exploit && t.secret && !t.sacrifice) return 'divin';
  return t.exploit || t.secret ? 'rare' : 'ordinaire';
}

/* =====================================================================
   DÉFAUT : même principe. Champ « poids » d'un Défaut :
     bas:  { courage: 1 }   points × (moyenne des affinités − affinité)
     haut: { ambition: 1 }  points × (affinité − moyenne des affinités)
     atags: { faim: 6 }     si l'Aspect reçu porte l'étiquette
     + flags, compteurs, traits, cauchemar, seulCauchemar, exige (comme les Aspects)
   ===================================================================== */
export function scoreDefaut(d, s, donnees, idAspect, traits = traitsDe(s)) {
  const p = d.poids || {};
  const sc = scoreCommun(p, s, donnees, traits);
  if (sc === null) return null;
  const vals = Object.values(s.affinites);
  const moy = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
  const f = facteurAff(s);
  let r = sc;
  for (const [k, w] of Object.entries(p.bas || {})) r += w * (moy - (s.affinites[k] || 0)) * f;
  for (const [k, w] of Object.entries(p.haut || {})) r += w * ((s.affinites[k] || 0) - moy) * f;
  const tags = ((idAspect && donnees.aspects[idAspect] && donnees.aspects[idAspect].tags) || '').split(' ');
  for (const [t, w] of Object.entries(p.atags || {})) if (tags.includes(t)) r += w;
  return r;
}

export function scoresDefauts(s, donnees, idAspect) {
  const traits = traitsDe(s);
  return Object.values(donnees.defauts)
    .map(d => ({ id: d.id, score: scoreDefaut(d, s, donnees, idAspect, traits) }))
    .filter(x => x.score !== null)
    .sort((x, y) => y.score - x.score);
}

export function choisirDefaut(s, donnees, idAspect, rng = Math.random) {
  const l = scoresDefauts(s, donnees, idAspect);
  if (!l.length) return Object.keys(donnees.defauts)[0];
  const seuil = l[0].score - Math.max(0.05 * Math.abs(l[0].score), 1e-6);
  const proches = l.filter(x => x.score >= seuil);
  return proches[Math.floor(rng() * proches.length)].id;
}

export function attribuerAspect(s, donnees, rng = Math.random) {
  const id = choisirAspect(s, donnees, rng);
  s.aspect = { id, nature: natureAspect(s) };
  if (!s.defaut) s.defaut = choisirDefaut(s, donnees, id, rng);   // un Défaut ne change jamais
}
