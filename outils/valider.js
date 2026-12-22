#!/usr/bin/env node
/* =====================================================================
   npm run valider
   1. Vérifie les cibles, réserves, lieux, jetons, effets, conditions.
   2. Vérifie que toutes les scènes sont accessibles et qu'il n'y a aucune impasse.
   3. Simule N parties au hasard (20 000 par défaut) et affiche les statistiques.
   4. Vérifie que chaque fin et chaque Aspect peut être obtenu (recherche ciblée).
   Options : --parties N   --graine N   --detail
   ===================================================================== */
import { chargerHistoire } from './charger.js';
import { donnees } from '../donnees/index.js';
import { creerMoteur } from '../src/moteur/moteur.js';
import { nouvelEtat, copier } from '../src/moteur/etat.js';
import { atomesCond, evalCond, compilerCond } from '../src/moteur/conditions.js';
import { traitsDe } from '../src/moteur/aspect.js';
import { REGLES_DEFAUT } from '../src/moteur/defauts.js';
const TRAITS = Object.keys(traitsDe({ relations: {}, compteurs: {}, flags: {}, souvenirs: [] }));
import { compilerEffet } from '../src/moteur/effets.js';
import { jetonsDe } from '../src/moteur/texte.js';
import { ACTES, JETONS, DEPARTS, ORIGINES, GENRES, AFFINITES, TONS, FAMILLES, ENTRAVES } from '../src/moteur/constantes.js';

const args = process.argv.slice(2);
const opt = (nom, def) => { const i = args.indexOf('--' + nom); return i >= 0 ? +args[i + 1] : def; };
const NB_PARTIES = opt('parties', 20000);
const GRAINE = opt('graine', 1234);
const DETAIL = args.includes('--detail');

/* Générateur pseudo-aléatoire reproductible */
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const ROUGE = s => '\x1b[31m' + s + '\x1b[0m', JAUNE = s => '\x1b[33m' + s + '\x1b[0m', VERT = s => '\x1b[32m' + s + '\x1b[0m', GRAS = s => '\x1b[1m' + s + '\x1b[0m';
const erreurs = [], avertissements = [];
const err = (msg, ou) => erreurs.push((ou ? ou + ' : ' : '') + msg);
const avert = (msg, ou) => avertissements.push((ou ? ou + ' : ' : '') + msg);
const pct = (n, t) => (t ? (100 * n / t).toFixed(1) : '0.0') + ' %';
const titre = t => console.log('\n' + GRAS('━━ ' + t + ' ' + '━'.repeat(Math.max(0, 60 - t.length))));

const t0 = Date.now();
const histoire = chargerHistoire();
const { scenes, pools } = histoire;
const ids = Object.keys(scenes);
const ou = sc => sc.fichier + ':' + sc.ligne + ' [' + sc.id + ']';

/* =====================================================================
   1. VÉRIFICATIONS DE STRUCTURE
   ===================================================================== */
for (const e of histoire.erreurs) err(e.msg, e.fichier + ':' + e.ligne + (e.scene ? ' [' + e.scene + ']' : ''));

const tags = new Set(Object.values(donnees.aspects).flatMap(a => (a.tags || '').split(' ').filter(Boolean)));
const flagsLus = new Map(), flagsPoses = new Set();
const blessuresLues = new Map(), blessuresPosees = new Set();
const usageFamilles = {}, usageEntraves = {}, usageDefauts = {};
const lire = (f, sc) => { if (!flagsLus.has(f)) flagsLus.set(f, sc.id); };

function verifCible(c, sc, quoi) {
  if (!c) { err(quoi + ' vide', ou(sc)); return; }
  if (c === '@retour') return;
  if (c === '@tirage') {
    if (!sc.tirages.length) err('« -> @tirage » sans ligne @tirage', ou(sc));
    if (!sc.suite) err('« -> @tirage » sans @suite de secours', ou(sc));
    for (const x of sc.tirages) { if (!scenes[x.cible]) avert('@tirage : scène « ' + x.cible + ' » pas encore écrite (ignorée)', ou(sc)); verifCondRefs(x.cond, sc); }
    return;
  }
  const m = c.match(/^~(\w+)(?:\*(\d+))?>(.+)$/);
  if (m) {
    if (!pools[m[1]]) err('réserve inconnue « ' + m[1] + ' »', ou(sc));
    if (!scenes[m[3]]) err('suite inconnue « ' + m[3] + ' » après la réserve', ou(sc));
    return;
  }
  if (!scenes[c]) err(quoi + ' inconnue « ' + c + ' »', ou(sc));
}
function verifTexte(t, sc) {
  for (const j of jetonsDe(t)) if (!JETONS.includes(j)) err('jeton inconnu « {' + j + '} »', ou(sc));
  // Accords mal formés : « fier{|ère} » donne « fierère » (il faut « fi{er|ère} »).
  for (const m of String(t).matchAll(/([A-Za-zÀ-ÿ]*)\{([^{}|]*)\|([^{}|]*)(?:\|[^{}]*)?\}/g)) {
    const masc = m[1] + m[2], suf = m[3];
    if (!m[2] && ((masc.endsWith('x') && suf.startsWith('se')) || (masc.endsWith('er') && suf.startsWith('ère')) || (masc.endsWith('e') && suf === 'e'))) err('accord mal formé « ' + m[0] + ' » (féminin : « ' + m[1] + suf + ' »)', ou(sc));
  }
  const ouv = (t.match(/\{/g) || []).length, fer = (t.match(/\}/g) || []).length;
  if (ouv !== fer) err('accolades déséquilibrées', ou(sc));
}
function verifCondRefs(cond, sc) {
  for (const a of atomesCond(cond)) {
    if (a.type === 'flag') lire(a.v, sc);
    if (a.type === 'cauchemar') lire('cauchemar_' + a.v, sc);
    if (a.type === 'aspect' && !donnees.aspects[a.v]) err('Aspect inconnu « ' + a.v + ' »', ou(sc));
    if (a.type === 'atag' && !tags.has(a.v)) err('étiquette d’Aspect inconnue « ' + a.v + ' »', ou(sc));
    if (a.type === 'defaut' && !donnees.defauts[a.v]) err('Défaut inconnu « ' + a.v + ' »', ou(sc));
    if (a.type === 'blessure' && !a.op && !blessuresLues.has(a.v)) blessuresLues.set(a.v, sc.id);
  }
}
function verifEffets(liste, sc) {
  for (const e of liste) {
    const f = compilerEffet(e);
    if (f.type === 'flag' && !f.retirer) flagsPoses.add(f.nom);
    if (f.type === 'blessure') blessuresPosees.add(f.id);
    if ((f.type === 'decouvre' || f.type === 'lieu') && !donnees.lieux[f.lieu]) err('lieu inconnu « ' + f.lieu + ' »', ou(sc));
    if (f.type === 'rel' && f.note) verifTexte(f.note, sc);
    if (f.type === 'div') verifTexte(f.texte, sc);
    if (f.type === 'objet' || f.type === 'blessure') { verifTexte(f.nom, sc); verifTexte(f.description, sc); }
  }
}

for (const sc of Object.values(scenes)) {
  if (sc.lieu && sc.lieu !== '?' && !donnees.lieux[sc.lieu]) err('lieu inconnu « ' + sc.lieu + ' »', ou(sc));
  if (sc.acte && !ACTES[sc.acte]) err('acte inconnu « ' + sc.acte + ' »', ou(sc));
  if (!sc.lieu) avert('scène sans @lieu', ou(sc));
  if (!sc.journal && sc.special !== 'mort') avert('scène sans @journal', ou(sc));
  if (sc.suite) verifCible(sc.suite, sc, 'suite');
  verifEffets(sc.effets, sc);
  sc.si.forEach(x => { verifCondRefs(x.cond, sc); verifEffets(x.effets, sc); });
  verifCondRefs(sc.condPool, sc);
  if (sc.journal) { verifTexte(sc.journal.titre, sc); verifTexte(sc.journal.resume, sc); }
  if (sc.specialArg) verifTexte(sc.specialArg, sc);
  for (const p of sc.paras) { verifTexte(p.texte, sc); verifCondRefs(p.cond, sc); }
  for (const c of sc.choix) {
    verifCible(c.cible, sc, 'cible');
    if (c.test) verifCible(c.sinon, sc, 'cible « sinon »');
    verifTexte(c.texte, sc);
    for (const r of c.recit || []) { verifTexte(r.texte, sc); verifCondRefs(r.cond, sc); }
    verifCondRefs(c.si, sc); verifCondRefs(c.test, sc);
    if (c.bloque) { verifCondRefs(c.bloque.cond, sc); verifTexte(c.bloque.raison, sc); }
    for (const a of [...atomesCond(c.si), ...atomesCond(c.test)]) if (a.type === 'famille') usageFamilles[a.v] = (usageFamilles[a.v] || 0) + 1;
    for (const a of atomesCond(c.bloque && c.bloque.cond)) {
      if (a.type === 'dtag') usageEntraves[a.v] = (usageEntraves[a.v] || 0) + 1;
      if (a.type === 'defaut') usageDefauts[a.v] = (usageDefauts[a.v] || 0) + 1;
    }
    verifEffets(c.effets, sc); verifEffets(c.effetsOk, sc);
    // Un flag de réussite posé AVANT le test s'applique aussi en cas d'échec.
    if (c.test) for (const e of c.effets) { const f = compilerEffet(e); if (f.type === 'flag' && /^(exploit|secret)/.test(f.nom)) avert('flag « ' + f.nom + ' » posé avant le test : il s’appliquera même en cas d’échec', ou(sc)); }
  }
  const terminal = sc.special === 'mort' || sc.special === 'fin';
  if (terminal && sc.choix.length) avert('scène de ' + sc.special + ' avec des choix (ignorés)', ou(sc));
  if ((sc.special === 'jalon' || sc.special === 'fin_acte') && !sc.suite) err('@special ' + sc.special + ' sans @suite', ou(sc));
  if (!terminal && !sc.suite && !sc.choix.length) err('impasse : aucun choix et aucune @suite', ou(sc));
  if (sc.pool && !sc.choix.length) err('événement sans choix', ou(sc));
}
/* Poids des Aspects : conditions valides, flags existants, Cauchemars écrits */
const aspectsEnAttente = new Set();
{
  const vus = new Set();
  for (const a of Object.values(donnees.aspects)) {
    const o = 'Aspect « ' + a.id + ' »';
    if (vus.has(a.id)) err('identifiant en double', o); vus.add(a.id);
    for (const r of ['dormeur', 'eveille', 'maitre', 'saint', 'supreme', 'sacre']) if (!a.capa || !Array.isArray(a.capa[r]) || a.capa[r].length !== 2) err('capacité « ' + r + ' » manquante', o);
    for (const pr of a.paires) for (const k of pr.split('+')) if (!AFFINITES.includes(k)) err('affinité inconnue « ' + k + ' »', o);
    const p = a.poids;
    if (!p) { avert('pas de champ poids', o); continue; }
    for (const k of Object.keys(p.aff || {})) if (!AFFINITES.includes(k)) err('poids : affinité inconnue « ' + k + ' »', o);
    for (const t of Object.keys(p.traits || {})) if (!TRAITS.includes(t)) err('poids : trait inconnu « ' + t + ' »', o);
    for (const f of Object.keys(p.flags || {})) if (!flagsPoses.has(f)) avert('poids : flag « ' + f + ' » jamais posé', o);
    if (p.exige) {
      const { erreurs: e2 } = compilerCond(p.exige);
      e2.forEach(m => err('poids.exige : ' + m, o));
      for (const at of atomesCond(p.exige)) if (at.type === 'flag' && !flagsPoses.has(at.v)) avert('poids.exige : flag « ' + at.v + ' » jamais posé', o);
    }
    if (p.cauchemar && !flagsPoses.has('cauchemar_' + p.cauchemar)) {
      if (p.seulCauchemar) aspectsEnAttente.add(a.id);
      else avert('poids : Cauchemar « ' + p.cauchemar + ' » pas encore écrit', o);
    }
  }
}
const defautsEnAttente = new Set();
for (const d of Object.values(donnees.defauts)) {
  const o = 'Défaut « ' + d.id + ' »', p = d.poids;
  if (!p) { avert('pas de champ poids', o); continue; }
  for (const k of [...Object.keys(p.bas || {}), ...Object.keys(p.haut || {})]) if (!AFFINITES.includes(k)) err('poids : affinité inconnue « ' + k + ' »', o);
  for (const t of Object.keys(p.traits || {})) if (!TRAITS.includes(t)) err('poids : trait inconnu « ' + t + ' »', o);
  for (const t of Object.keys(p.atags || {})) if (!tags.has(t)) err('poids : étiquette d’Aspect inconnue « ' + t + ' »', o);
  for (const f of Object.keys(p.flags || {})) if (!flagsPoses.has(f)) avert('poids : flag « ' + f + ' » jamais posé', o);
  if (p.exige) compilerCond(p.exige).erreurs.forEach(m => err('poids.exige : ' + m, o));
  if (p.cauchemar && p.seulCauchemar && !flagsPoses.has('cauchemar_' + p.cauchemar)) defautsEnAttente.add(d.id);
}
for (const [b, sc] of blessuresLues) if (!blessuresPosees.has(b)) avert('blessure « ' + b + ' » lue mais jamais infligée', ou(scenes[sc]));
for (const a of Object.values(donnees.aspects)) {
  if (!a.familles || !a.familles.length) err('aucune famille (donnees/aspects/familles.js)', 'Aspect « ' + a.id + ' »');
  for (const f of a.familles || []) if (!(f in FAMILLES)) err('famille inconnue « ' + f + ' »', 'Aspect « ' + a.id + ' »');
}
for (const d of Object.values(donnees.defauts)) {
  if (!d.entraves || !d.entraves.length) err('aucune entrave (donnees/defauts/entraves.js)', 'Défaut « ' + d.id + ' »');
  for (const e of d.entraves || []) if (!(e in ENTRAVES)) err('entrave inconnue « ' + e + ' »', 'Défaut « ' + d.id + ' »');
}
/* Combats (@combat) : au moins un choix doit pouvoir blesser ou tuer.
   Après le Premier Cauchemar, au moins un choix doit dépendre de l'Aspect. */
const AVANT_ASPECT = /(^|\/)(prologue|cauchemars\/1_|evenements\/ev_(col|nav|prologue|vaudrenne|cloches|mine))/;
const blesseOuTue = id => { const x = scenes[id]; return !!x && (x.special === 'mort' || x.effets.concat(x.si.flatMap(y => y.effets)).some(e => compilerEffet(e).type === 'blessure')); };
for (const sc of Object.values(scenes)) {
  if (!sc.combat) continue;
  const risque = sc.choix.some(c => [c.cible, c.sinon].some(blesseOuTue) || c.effets.concat(c.effetsOk).some(e => compilerEffet(e).type === 'blessure'));
  if (!risque) avert('combat sans aucun choix qui blesse ou tue', ou(sc));
  if (!sc.choix.some(c => ![c.cible, c.sinon].some(t => scenes[t] && scenes[t].special === 'mort') || c.test)) avert('combat où tous les choix tuent', ou(sc));
  if (!AVANT_ASPECT.test(sc.fichier) && !sc.choix.some(c => atomesCond(c.si).some(a => ['famille', 'aspect', 'atag'].includes(a.type)))) avert('combat sans choix d’Aspect (si famille:…)', ou(sc));
}
for (const [f, sc] of flagsLus) if (!flagsPoses.has(f)) avert('flag « ' + f + ' » lu mais jamais posé', ou(scenes[sc]));

/* Récit décalé : un choix suivi d'un tirage d'événements (« ~reserve>suite »)
   ne doit pas être raconté par la scène « suite » (le joueur lirait les
   événements avant). Le raconter dans le choix lui-même (lignes « + »). */
for (const sc of Object.values(scenes)) for (const c of sc.choix) {
  const m = c.cible.match(/^~\w+(?:\*\d+)?>(\w+)$/);
  if (!m || !scenes[m[1]]) continue;
  const poses = new Set(c.effets.concat(c.effetsOk).map(compilerEffet).filter(f => f.type === 'flag' && !f.retirer).map(f => f.nom));
  for (const p of scenes[m[1]].paras) { const pf = atomesCond(p.cond).filter(a => a.type === 'flag' && !a.non); if (pf.length && pf.every(a => poses.has(a.v))) for (const a of pf.slice(0, 1)) avert('récit décalé : « ' + m[1] + ' » raconte « ' + a.v + ' » après les événements tirés ; le raconter dans le choix (ligne « + »)', ou(sc)); }
}

/* Récit sauté : un choix mène à une scène B qui ne le raconte pas, puis B
   enchaîne sur un tirage d'événements et c'est la scène d'après qui raconte
   le choix (le joueur lit B et les événements avant le récit de son action). */
for (const A of Object.values(scenes)) for (const c of A.choix) {
  if (c.recit || /^[~@]/.test(c.cible) || !scenes[c.cible]) continue;
  const B = scenes[c.cible];
  const poses = new Set(c.effets.concat(c.effetsOk).map(compilerEffet).filter(f => f.type === 'flag' && !f.retirer).map(f => f.nom));
  if (!poses.size) continue;
  const parle = sc => sc.paras.some(p => { const pf = atomesCond(p.cond).filter(a => a.type === 'flag' && !a.non); return pf.length && pf.every(a => poses.has(a.v)); });
  if (parle(B)) continue;
  for (const d of B.choix) { const m = d.cible.match(/^~\w+(?:\*\d+)?>(\w+)$/); if (m && scenes[m[1]] && parle(scenes[m[1]])) { avert('récit sauté : « ' + B.id + ' » ne raconte pas ce choix, et « ' + m[1] + ' » le raconte après les événements ; le raconter dans le choix (ligne « + ») : « ' + c.texte.slice(0, 40) + '… »', ou(A)); break; } }
}

/* Règle de cohérence : quand plusieurs choix mènent à la même scène et que
   cette scène raconte ce qui s'est passé (paragraphes ?flag:…), chaque choix
   doit laisser une trace différente (un flag ou une relation qui lui est propre). */
for (const sc of Object.values(scenes)) {
  const parCible = {};
  for (const c of sc.choix) if (scenes[c.cible]) (parCible[c.cible] = parCible[c.cible] || []).push(c);
  for (const [cible, liste] of Object.entries(parCible)) {
    if (liste.length < 2) continue;
    // Flags que la scène suivante raconte (paragraphes ?flag:…)
    const racontes = new Set(scenes[cible].paras.flatMap(p => atomesCond(p.cond).filter(a => a.type === 'flag').map(a => a.v)));
    if (!racontes.size) continue;
    const trace = c => (c.recit ? ['récit:' + c.ligne] : []).concat(c.effets.concat(c.effetsOk).map(compilerEffet).filter(f => f.type === 'flag' && !f.retirer && racontes.has(f.nom)).map(f => f.nom)).sort().join('|');
    const vues = new Map();
    for (const c of liste) {
      const t = trace(c);
      // Deux choix différents qui posent EXACTEMENT les mêmes flags racontés :
      // la scène suivante racontera la même chose pour les deux.
      if (t && vues.has(t)) avert('deux choix vers « ' + cible + ' » posent le même flag raconté (' + t + ') : « ' + vues.get(t).texte.slice(0, 40) + '… » / « ' + c.texte.slice(0, 40) + '… ». Vérifier que la suite convient aux deux.', ou(sc));
      vues.set(t, c);
    }
  }
}

/* =====================================================================
   2. ACCESSIBILITÉ ET IMPASSES (graphe statique)
   ===================================================================== */
// Contexte de réserve : quelle réserve un « @retour » referme-t-il ?
const retoursDePool = {};
for (const sc of Object.values(scenes)) for (const c of [...sc.choix.map(x => x.cible), sc.suite]) {
  const m = c && c.match(/^~(\w+)(?:\*\d+)?>(.+)$/);
  if (m) (retoursDePool[m[1]] = retoursDePool[m[1]] || new Set()).add(m[2]);
}
const contexte = {};
for (const [p, liste] of Object.entries(pools)) {
  const pile = [...liste];
  while (pile.length) {
    const id = pile.pop(); if (contexte[id]) continue; contexte[id] = p;
    for (const c of scenes[id].choix) for (const t of [c.cible, c.sinon]) if (t && scenes[t] && !scenes[t].pool) pile.push(t);
  }
}
function successeurs(id) {
  const sc = scenes[id], res = new Set();
  const ajouter = c => {
    if (!c) return;
    if (c === '@tirage') { for (const x of sc.tirages) if (scenes[x.cible]) res.add(x.cible); if (sc.suite) res.add(sc.suite); return; }
    if (c === '@retour') {
      const p = contexte[id];
      for (const e of pools[p] || []) res.add(e);
      for (const r of retoursDePool[p] || []) res.add(r);
      return;
    }
    const m = c.match(/^~(\w+)(?:\*\d+)?>(.+)$/);
    if (m) { for (const e of pools[m[1]] || []) res.add(e); res.add(m[2]); return; }
    if (scenes[c]) res.add(c);
  };
  for (const c of sc.choix) { ajouter(c.cible); ajouter(c.sinon); }
  ajouter(sc.suite);
  return [...res];
}
const SUCC = Object.fromEntries(ids.map(id => [id, successeurs(id)]));
const departs = Object.values(DEPARTS);
const accessibles = new Set();
{ const pile = [...departs]; while (pile.length) { const id = pile.pop(); if (accessibles.has(id) || !scenes[id]) continue; accessibles.add(id); pile.push(...SUCC[id]); } }
const inaccessibles = ids.filter(id => !accessibles.has(id));
inaccessibles.forEach(id => err('scène inaccessible', ou(scenes[id])));

// Scènes qui ne peuvent mener à aucune issue (fin ou mort)
const PRED = Object.fromEntries(ids.map(id => [id, []]));
for (const id of ids) for (const s2 of SUCC[id]) if (PRED[s2]) PRED[s2].push(id);
const versIssue = new Set();
{ const pile = ids.filter(id => scenes[id].special === 'fin' || scenes[id].special === 'mort'); while (pile.length) { const id = pile.pop(); if (versIssue.has(id)) continue; versIssue.add(id); pile.push(...PRED[id]); } }
ids.filter(id => accessibles.has(id) && !versIssue.has(id)).forEach(id => err('impasse : aucune fin ni mort atteignable depuis cette scène', ou(scenes[id])));

/* =====================================================================
   3. SIMULATION
   ===================================================================== */
const FINS = ids.filter(id => scenes[id].special === 'fin');
const JALONS = ids.filter(id => scenes[id].special === 'jalon');
const rng = mulberry32(GRAINE);
const moteur = creerMoteur(histoire, donnees, { rng });
const origines = Object.keys(ORIGINES), genres = Object.keys(GENRES);

function nouvellePartie() {
  const s = nouvelEtat();
  s.identite = { nom: 'Test', genre: genres[Math.floor(rng() * genres.length)], age: 16, origine: origines[Math.floor(rng() * origines.length)] };
  return s;
}

/* Joue une partie. politique(s, sc, visibles) → choix. reprise : nombre de
   morts autorisées (on revient avant le choix fatal et on en essaie un autre). */
function jouer(politique, { reprise = 0, arret = null } = {}) {
  const s = nouvellePartie();
  const stat = { morts: [], incidents: [], introuvables: [] };
  let r = moteur.entrer(s, DEPARTS[s.identite.origine], null, { sansTexte: true });
  let morts = 0, pas = 0, avant = null, interdits = null;
  while (pas++ < 3000) {
    if (r.type === 'introuvable') { stat.introuvables.push(r.id); return { s, fin: null, stat }; }
    if (arret && arret(s, r)) return { s, fin: 'arret', stat };
    if (r.type === 'mort') {
      stat.morts.push(r.id);
      if (morts++ >= reprise || !avant) return { s, fin: 'mort', mort: r.id, stat };
      Object.assign(s, copier(avant.etat)); interdits = avant.interdits; interdits.add(avant.choix);
      r = { type: null, id: s.scene };
      continue;
    }
    if (r.type === 'fin') return { s, fin: r.id, stat };
    const sc = scenes[s.scene];
    if (r.type === 'jalon' || r.type === 'fin_acte') { r = moteur.entrer(s, sc.suite, null, { sansTexte: true }); interdits = null; continue; }
    let vis = moteur.choixVisibles(s, sc);
    if (s.defaut || s.aspect || (s.blessures || []).length) for (const { c, bloque, bloqueCond } of moteur.choixAffiches(s, sc)) {
      if (bloque) { const t = atomesCond(bloqueCond).map(a => a.type); if (t.includes('dtag') || t.includes('defaut')) stat.parDefaut = true; else if (t.includes('blessure')) stat.parBlessure = true; }
      else if (atomesCond(c.si).some(a => a.type === 'famille' || a.type === 'aspect' || a.type === 'atag')) stat.choixAspect = (stat.choixAspect || 0) + 1;
    }
    if (!vis.length) { stat.incidents.push(sc.id); r = moteur.entrer(s, moteur.suiteParDefaut(sc), null, { sansTexte: true }); continue; }
    if (interdits && interdits.size) { const v2 = vis.filter(c => !interdits.has(c)); if (v2.length) vis = v2; }
    const c = politique(s, sc, vis);
    if (reprise) avant = { etat: copier(s), choix: c, interdits: interdits && s.scene === avant?.etat.scene ? interdits : new Set() };
    interdits = null;
    r = moteur.choisir(s, c, { sansTexte: true });
    if ((s.alertes || []).length) stat.coutDefaut = true;
  }
  stat.incidents.push('boucle infinie ?');
  return { s, fin: null, stat };
}
const auHasard = (s, sc, vis) => vis[Math.floor(rng() * vis.length)];

titre('Simulation de ' + NB_PARTIES + ' parties au hasard');
const S = { coutDefaut: 0, bloqueDefaut: 0, bloqueBlessure: 0, choixAspect: [], blesses: 0, fins: {}, morts: {}, aspects: {}, defauts: {}, natures: {}, premiers: {}, longueurs: [], evenements: [], vus: new Set(), incidents: {}, introuvables: {}, jalons: {} };
let nbFins = 0, nbMorts = 0, nbAutres = 0, avecAspect = 0;
for (let i = 0; i < NB_PARTIES; i++) {
  const { s, fin, mort, stat } = jouer(auHasard);
  if (s.aspect) { if (stat.coutDefaut) S.coutDefaut++; if (stat.parDefaut) S.bloqueDefaut++; if (stat.parBlessure) S.bloqueBlessure++; S.choixAspect.push(stat.choixAspect || 0); }
  if ((s.blessures || []).length) S.blesses++;
  if (fin === 'mort') { nbMorts++; S.morts[mort] = (S.morts[mort] || 0) + 1; }
  else if (fin) { nbFins++; S.fins[fin] = (S.fins[fin] || 0) + 1; S.longueurs.push(s.nbScenes); }
  else nbAutres++;
  if (s.aspect) { avecAspect++; S.aspects[s.aspect.id] = (S.aspects[s.aspect.id] || 0) + 1; S.defauts[s.defaut] = (S.defauts[s.defaut] || 0) + 1; S.natures[s.aspect.nature] = (S.natures[s.aspect.nature] || 0) + 1; }
  { const l = s.lieuxDecouverts.map(x => donnees.lieux[x]).find(x => x && x.monde === 'cauchemar1'); if (l) S.premiers[l.groupe] = (S.premiers[l.groupe] || 0) + 1; }
  for (const j of JALONS) if (s.vus.includes(j)) S.jalons[j] = (S.jalons[j] || 0) + 1;
  S.evenements.push(s.evenements || 0);
  s.vus.forEach(v => S.vus.add(v));
  stat.incidents.forEach(x => (S.incidents[x] = (S.incidents[x] || 0) + 1));
  stat.introuvables.forEach(x => (S.introuvables[x] = (S.introuvables[x] || 0) + 1));
}
const tri = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
const stats = l => { if (!l.length) return 'aucune'; const t = l.slice().sort((a, b) => a - b); const moy = t.reduce((a, b) => a + b, 0) / t.length; return 'min ' + t[0] + ' · médiane ' + t[t.length >> 1] + ' · moyenne ' + moy.toFixed(1) + ' · max ' + t[t.length - 1]; };

console.log('Parties terminées par une fin : ' + nbFins + ' (' + pct(nbFins, NB_PARTIES) + ') · par une mort : ' + nbMorts + ' (' + pct(nbMorts, NB_PARTIES) + ')' + (nbAutres ? ROUGE(' · bloquées : ' + nbAutres) : ''));
console.log('\nRépartition des fins (' + FINS.length + ' fins écrites) :');
for (const f of FINS.slice().sort((a, b) => (S.fins[b] || 0) - (S.fins[a] || 0))) console.log('  ' + (S.fins[f] ? '' : JAUNE('✗ ')) + (scenes[f].specialArg.padEnd(36)) + String(S.fins[f] || 0).padStart(6) + '  ' + pct(S.fins[f] || 0, nbFins));
console.log('\nJalons franchis (ne comptent pas comme fins) :');
for (const j of JALONS) console.log('  ' + scenes[j].specialArg.padEnd(36) + String(S.jalons[j] || 0).padStart(6) + '  ' + pct(S.jalons[j] || 0, NB_PARTIES));
console.log('\nMorts les plus fréquentes :');
tri(S.morts).slice(0, DETAIL ? 99 : 10).forEach(([k, v]) => console.log('  ' + k.padEnd(36) + String(v).padStart(6) + '  ' + pct(v, nbMorts)));
console.log('\nPremier Cauchemar (parties qui y entrent) :');
tri(S.premiers).forEach(([k, v]) => console.log('  ' + (donnees.cauchemars[k] || k).padEnd(36) + String(v).padStart(6) + '  ' + pct(v, NB_PARTIES)));
console.log('\nAspects obtenus (' + Object.keys(S.aspects).length + ' / ' + Object.keys(donnees.aspects).length + ', sur ' + avecAspect + ' parties) :');
console.log('  ' + tri(S.aspects).map(([k, v]) => k + ' ' + pct(v, avecAspect)).join(' · '));
console.log('\nDéfauts obtenus :');
console.log('  ' + tri(S.defauts).map(([k, v]) => k + ' ' + pct(v, avecAspect)).join(' · '));
console.log('Natures : ' + tri(S.natures).map(([k, v]) => k + ' ' + pct(v, avecAspect)).join(' · '));
console.log('\nAspects et Défauts dans l’histoire (parties avec un Aspect) :');
console.log('  Choix d’Aspect proposés par partie : ' + stats(S.choixAspect));
console.log('  Parties où le Défaut a bloqué au moins un choix : ' + pct(S.bloqueDefaut, avecAspect) + ' · a fait payer un choix : ' + pct(S.coutDefaut, avecAspect) + ' · une blessure a bloqué un choix : ' + pct(S.bloqueBlessure, avecAspect) + ' · parties finies avec une blessure : ' + pct(S.blesses, NB_PARTIES));
console.log('  Choix par famille d’Aspect écrits : ' + Object.keys(FAMILLES).map(f => f + ' ' + (usageFamilles[f] || 0)).join(' · '));
// Les marqueurs « compte x+1 » déclenchent aussi les règles automatiques (src/moteur/defauts.js)
for (const sc of Object.values(scenes)) for (const c of sc.choix) for (const r of REGLES_DEFAUT) if (c.effets.concat(c.effetsOk).some(e => { const f = compilerEffet(e); return f.type === 'compte' && f.nom === r.compteur && f.delta > 0; })) usageEntraves[r.entrave] = (usageEntraves[r.entrave] || 0) + 1;
console.log('  Choix touchés par chaque entrave de Défaut : ' + Object.keys(ENTRAVES).map(e => e + ' ' + (usageEntraves[e] || 0)).join(' · '));
console.log('\nLongueur des parties terminées (scènes) : ' + stats(S.longueurs));
console.log('Événements tirés par partie : ' + stats(S.evenements));
const jamais = ids.filter(id => !S.vus.has(id));
console.log('Scènes jamais visitées par la simulation : ' + jamais.length + (jamais.length && DETAIL ? ' → ' + jamais.join(', ') : ''));
for (const [k, v] of tri(S.incidents)) err('aucun choix visible (' + v + ' fois)', '[' + k + ']');
for (const [k, v] of tri(S.introuvables)) err('scène introuvable pendant la simulation (' + v + ' fois)', '[' + k + ']');

/* =====================================================================
   4. RECHERCHE CIBLÉE : chaque fin et chaque Aspect peut-il être obtenu ?
   ===================================================================== */
titre('Recherche ciblée des fins, des Aspects et des Défauts');
function versCible(cible) {
  const ok = new Set(); const pile = [cible];
  while (pile.length) { const id = pile.pop(); if (ok.has(id)) continue; ok.add(id); pile.push(...PRED[id]); }
  return ok;
}
const ciblesChoix = (s, c) => {
  const t = []; for (const x of [c.cible, c.sinon]) {
    if (!x) continue;
    if (x === '@retour') { t.push(...(pools[s.pool] || []), s.retour); continue; }
    if (x === '@tirage') { t.push(...scenes[s.scene].tirages.map(y => y.cible), scenes[s.scene].suite); continue; }
    const m = x.match(/^~(\w+)(?:\*\d+)?>(.+)$/);
    if (m) t.push(...(pools[m[1]] || []), m[2]); else t.push(x);
  }
  return t.filter(Boolean);
};

const finsManquantes = [];
for (const f of FINS) {
  if (S.fins[f]) continue;
  const ok = versCible(f);
  const politique = (s, sc, vis) => {
    const bons = vis.filter(c => ciblesChoix(s, c).some(t => ok.has(t)));
    const l = bons.length ? bons : vis; return l[Math.floor(rng() * l.length)];
  };
  let trouve = false;
  for (let k = 0; k < 4000 && !trouve; k++) if (jouer(politique, { reprise: 30 }).fin === f) trouve = true;
  console.log('  ' + (trouve ? VERT('✓') : ROUGE('✗')) + ' fin « ' + scenes[f].specialArg + ' » ' + (trouve ? 'atteinte par une suite de choix ciblée' : 'introuvable'));
  if (!trouve) { finsManquantes.push(f); err('fin impossible à atteindre', ou(scenes[f])); }
}
if (!finsManquantes.length) console.log('  ' + VERT('✓') + ' Toutes les fins (' + FINS.length + ') sont atteignables.');

const aspectsManquants = [];
/* Gain d'un choix pour un Aspect : affinités pondérées par ses poids
   (les autres affinités comptent -0,3) et flags qui lui rapportent des points. */
function gainPour(a) {
  const p = a.poids || {};
  const w = {};
  for (const pr of a.paires) for (const k of pr.split('+')) w[k] = 1;
  Object.assign(w, p.aff || {});
  const fl = Object.assign({}, p.flags || {});
  // Les flags cités par la condition « exige » rapportent aussi des points.
  if (p.exige) for (const at of atomesCond(p.exige)) if (at.type === 'flag') fl[at.v] = Math.max(fl[at.v] || 0, 3);
  const tr = p.traits || {}, cp = p.compteurs || {};
  // Image avant le sommeil qui oriente vers le Cauchemar de l'Aspect
  const IMAGES = { col: 'image_neige', nav: 'image_mer', vaudrenne: 'image_pluie', cloches: 'image_cloche', mine: 'image_noir' };
  if (p.cauchemar && IMAGES[p.cauchemar]) fl[IMAGES[p.cauchemar]] = Math.max(fl[IMAGES[p.cauchemar]] || 0, 50);
  return c => c.effets.concat(c.effetsOk).map(compilerEffet).reduce((t, f) => {
    if (f.type === 'aff') for (const [k, v] of Object.entries(f.deltas)) t += v * (w[k] ?? (v > 0 ? -0.3 : 0));
    if (f.type === 'flag' && !f.retirer) {
      t += fl[f.nom] || 0;
      if (f.nom === 'sacrifie') t += 3 * (tr.sacrifice || 0);
      if (f.nom === 'exploit') t += 3 * (tr.exploit || 0);
      if (/^secret_/.test(f.nom)) t += 3 * (tr.secret || 0);
    }
    if (f.type === 'compte') t += f.delta * ((tr[f.nom] || 0) + (cp[f.nom] || 0));
    if (f.type === 'rel') t += (f.delta / 10) * ((tr.allies || 0) - (tr.seul || 0));
    return t;
  }, 0);
}
for (const a of Object.values(donnees.aspects)) {
  if (S.aspects[a.id]) continue;
  if (aspectsEnAttente.has(a.id)) { console.log('  ' + JAUNE('…') + ' Aspect « ' + a.nom + ' » en attente du Cauchemar « ' + a.poids.cauchemar + ' »'); continue; }
  const gain = gainPour(a);
  let alea = 0.2;
  const politique = (s, sc, vis) => { if (rng() < alea) return vis[Math.floor(rng() * vis.length)]; let m = vis[0]; for (const c of vis) if (gain(c) > gain(m)) m = c; return m; };
  let trouve = false;
  // Trois passes, de plus en plus exploratoires (Aspects rares, compétition entre Cauchemars).
  for (let k = 0; k < 12000 && !trouve; k++) { alea = k < 3000 ? 0.2 : k < 7000 ? 0.35 : 0.5; const { s } = jouer(politique, { reprise: 30, arret: s => !!s.aspect }); if (s.aspect && s.aspect.id === a.id) trouve = true; }
  console.log('  ' + (trouve ? VERT('✓') : ROUGE('✗')) + ' Aspect « ' + a.nom + ' »');
  if (!trouve) { aspectsManquants.push(a.id); err('Aspect impossible à obtenir « ' + a.id + ' »'); }
}
if (!aspectsManquants.length) console.log('  ' + VERT('✓') + ' Tous les Aspects (' + (Object.keys(donnees.aspects).length - aspectsEnAttente.size) + ') peuvent être obtenus' + (aspectsEnAttente.size ? ', ' + aspectsEnAttente.size + ' en attente de leur Cauchemar.' : '.'));
if (aspectsEnAttente.size) avert(aspectsEnAttente.size + ' Aspect(s) en attente de leur Cauchemar : ' + [...aspectsEnAttente].join(', '));

const defautsManquants = [];
for (const d of Object.values(donnees.defauts)) {
  if (S.defauts[d.id]) continue;
  if (defautsEnAttente.has(d.id)) { console.log('  ' + JAUNE('…') + ' Défaut « ' + d.nom + ' » en attente de son Cauchemar'); continue; }
  const p = d.poids || {};
  // Un Défaut se gagne en montant ses affinités « haut » et en évitant ses affinités « bas ».
  const faux = { paires: [], poids: { aff: Object.fromEntries([...Object.entries(p.haut || {}), ...Object.entries(p.bas || {}).map(([k, v]) => [k, -v])]), flags: p.flags, traits: p.traits, compteurs: p.compteurs, exige: p.exige, cauchemar: p.cauchemar } };
  const gainD = gainPour(faux);
  // Défaut lié à l'Aspect reçu (atags) : viser aussi, à tour de rôle, un Aspect qui porte l'étiquette.
  const porteurs = Object.values(donnees.aspects).filter(x => Object.keys(p.atags || {}).some(t => (x.tags || '').split(' ').includes(t))).map(gainPour);
  let gain = gainD;
  const politique = (s, sc, vis) => { if (rng() < 0.3) return vis[Math.floor(rng() * vis.length)]; let m = vis[0]; for (const c of vis) if (gain(c) > gain(m)) m = c; return m; };
  let trouve = false;
  for (let k = 0; k < 10000 && !trouve; k++) {
    if (porteurs.length) { const gA = porteurs[k % porteurs.length]; gain = c => gainD(c) + gA(c); }
    const { s } = jouer(politique, { reprise: 30, arret: s => !!s.aspect }); if (s.defaut === d.id) trouve = true;
  }
  console.log('  ' + (trouve ? VERT('✓') : ROUGE('✗')) + ' Défaut « ' + d.nom + ' »');
  if (!trouve) { defautsManquants.push(d.id); err('Défaut impossible à obtenir « ' + d.id + ' »'); }
}
if (!defautsManquants.length) console.log('  ' + VERT('✓') + ' Tous les Défauts (' + (Object.keys(donnees.defauts).length - defautsEnAttente.size) + ') peuvent être obtenus' + (defautsEnAttente.size ? ', ' + defautsEnAttente.size + ' en attente de leur Cauchemar.' : '.'));
{ const max = tri(S.defauts)[0]; if (max && max[1] / avecAspect > 0.2) avert('le Défaut « ' + max[0] + ' » tombe dans ' + pct(max[1], avecAspect) + ' des parties au hasard (objectif : moins de 20 %)'); }

/* =====================================================================
   5. STYLES DE JEU : deux styles différents donnent-ils des Aspects différents ?
   Un style choisit son ton (prudent, audacieux…) 80 % du temps quand il le peut.
   On compare la chance que deux parties donnent le même Aspect, entre deux
   parties du même style et entre deux styles différents.
   ===================================================================== */
titre('Styles de jeu et Aspects');
const NB_STYLE = Math.max(100, Math.min(600, Math.round(NB_PARTIES / 20)));
const repStyles = {};
for (const ton of TONS) {
  const politique = (s, sc, vis) => { const l = vis.filter(c => c.ton === ton); const t = l.length && rng() < 0.8 ? l : vis; return t[Math.floor(rng() * t.length)]; };
  const rep = {}; let n = 0;
  for (let k = 0; k < NB_STYLE; k++) { const { s } = jouer(politique, { reprise: 30, arret: s => !!s.aspect }); if (s.aspect) { rep[s.aspect.id] = (rep[s.aspect.id] || 0) + 1; n++; } }
  for (const k in rep) rep[k] /= n || 1;
  repStyles[ton] = rep;
  console.log('  ' + ton.padEnd(13) + Object.keys(rep).length + ' Aspects · les plus fréquents : ' + tri(rep).slice(0, 4).map(([k, v]) => k + ' ' + (100 * v).toFixed(0) + ' %').join(', '));
}
const collision = (p, q) => Object.keys(p).reduce((t, k) => t + p[k] * (q[k] || 0), 0);
const tons = Object.keys(repStyles);
let intra = 0, inter = 0, nInter = 0;
for (const a of tons) { intra += collision(repStyles[a], repStyles[a]); for (const b of tons) if (a < b) { inter += collision(repStyles[a], repStyles[b]); nInter++; } }
intra /= tons.length; inter /= nInter || 1;
console.log('Même Aspect pour deux parties du même style : ' + (100 * intra).toFixed(1) + ' % · de deux styles différents : ' + (100 * inter).toFixed(1) + ' %');
if (inter > 0.1) avert('deux styles de jeu différents donnent le même Aspect dans ' + (100 * inter).toFixed(1) + ' % des cas (objectif : moins de 10 %)');

/* =====================================================================
   BILAN
   ===================================================================== */
titre('Bilan');
console.log('Scènes : ' + ids.length + ' · Réserves : ' + Object.keys(pools).length + ' (' + Object.values(pools).reduce((a, l) => a + l.length, 0) + ' événements) · Fins : ' + FINS.length + ' · Jalons : ' + JALONS.length + ' · Aspects : ' + Object.keys(donnees.aspects).length + ' · Défauts : ' + Object.keys(donnees.defauts).length);
if (avertissements.length) {
  console.log(JAUNE(avertissements.length + ' avertissement(s)') + (DETAIL ? ' :' : ' (--detail pour tout voir)'));
  avertissements.slice(0, DETAIL ? 9999 : 8).forEach(a => console.log('  ' + JAUNE('!') + ' ' + a));
}
if (erreurs.length) {
  console.log(ROUGE(erreurs.length + ' erreur(s) :'));
  erreurs.forEach(e => console.log('  ' + ROUGE('✗') + ' ' + e));
} else console.log(VERT('Aucune erreur.'));
console.log('Durée : ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exit(erreurs.length ? 1 : 0);
