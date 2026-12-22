#!/usr/bin/env node
/* =====================================================================
   npm run analyse -- <commande> <argument>
   Outils de diagnostic utilisés pendant l'écriture (au hasard, 4 000 parties) :

   longueur <motif>     Nombre de scènes jouées dans les fichiers dont le nom
                        contient <motif> (ex. 1_mine, acte2), par partie qui
                        les traverse jusqu'au bout, nombre de mots, et issues
                        (fins, morts, dernière scène vue du fichier).
                        Les événements tirés pendant le passage sont comptés
                        à part, puis dans le total.
   trajet <de> <à>      Scènes jouées et mots entre deux scènes (un acte entier
                        avec ses Cauchemars : trajet a5_debut a6_debut), et
                        où les autres parties s'arrêtent.
   affinites <scène>    Répartition des affinités (quartiles) quand on arrive
                        à <scène>. Sert à régler les seuils des « test ».
   aspect <id>          Joue en visant l'Aspect <id> (même politique que la
                        recherche ciblée du validateur) et affiche qui gagne,
                        et le meilleur écart de score obtenu. Sert à
                        rééquilibrer un Aspect « impossible à obtenir ».
   ===================================================================== */
import { chargerHistoire } from './charger.js';
import { donnees } from '../donnees/index.js';
import { creerMoteur } from '../src/moteur/moteur.js';
import { nouvelEtat } from '../src/moteur/etat.js';
import { scoresAspects, scoreAspect } from '../src/moteur/aspect.js';
import { compilerEffet } from '../src/moteur/effets.js';
import { atomesCond } from '../src/moteur/conditions.js';
import { DEPARTS, ORIGINES } from '../src/moteur/constantes.js';

const [cmd, arg, arg2] = process.argv.slice(2);
const N = 4000;
const h = chargerHistoire();
const m = creerMoteur(h, donnees);
const origines = Object.keys(ORIGINES);

/* Joue une partie. choisir(s, sc, vis) → choix ; stop(s, sc) → true pour arrêter. */
function partie(i, choisir, stop) {
  const s = nouvelEtat();
  s.identite = { nom: 'T', genre: ['homme', 'femme', 'non-binaire'][i % 3], age: 16, origine: origines[i % 4] };
  let r = m.entrer(s, DEPARTS[s.identite.origine], null, { sansTexte: true });
  for (let k = 0; k < 2000; k++) {
    if (r.type === 'mort' || r.type === 'fin') return { s, r };
    const sc = h.scenes[s.scene];
    if (stop && stop(s, sc)) return { s, r: { type: 'arret' } };
    if (r.type === 'jalon' || r.type === 'fin_acte') { r = m.entrer(s, sc.suite, null, { sansTexte: true }); continue; }
    const v = m.choixVisibles(s, sc);
    if (!v.length) return { s, r: { type: 'bloque' } };
    r = m.choisir(s, choisir(s, sc, v), { sansTexte: true });
  }
  return { s, r: { type: 'boucle' } };
}
const auHasard = (s, sc, v) => v[Math.floor(Math.random() * v.length)];
const quartiles = l => { l.sort((a, b) => a - b); return ['min ' + l[0], 'p25 ' + l[l.length >> 2], 'méd ' + l[l.length >> 1], 'p75 ' + l[(3 * l.length) >> 2], 'max ' + l[l.length - 1]].join(' · '); };

if (cmd === 'longueur' && arg) {
  const mots = id => h.scenes[id].paras.reduce((t, p) => t + p.texte.split(/\s+/).length, 0);
  const nb = [], ne = [], nm = [], issues = {};
  for (let i = 0; i < N; i++) {
    let dedans = 0, ev = 0, w = 0, derniere = null, sorti = false, vu = -1;
    const { s, r } = partie(i, auHasard, (s, sc) => {
      if (s.nbScenes === vu) return false;
      vu = s.nbScenes;
      if (sc.fichier.includes(arg)) { dedans++; w += mots(sc.id); derniere = sc.id; }
      else if (dedans && (sc.pool || s.pool)) { ev++; w += mots(sc.id); }   // événement tiré pendant le passage
      else if (dedans) { sorti = true; return true; }
      return false;
    });
    if (!dedans) continue;
    const cle = sorti ? 'sortie après ' + derniere : r.type === 'mort' ? 'mort : ' + s.scene : r.type === 'fin' ? 'fin : ' + s.scene : r.type + ' : ' + s.scene;
    issues[cle] = (issues[cle] || 0) + 1;
    if (sorti) { nb.push(dedans); ne.push(ev); nm.push(w); }
  }
  console.log('Parties qui traversent « ' + arg + ' » jusqu\'au bout : ' + nb.length);
  if (nb.length) { console.log('Scènes du fichier : ' + quartiles(nb)); console.log('Événements tirés : ' + quartiles(ne)); console.log('Total : ' + quartiles(nb.map((x, j) => x + ne[j]))); console.log('Mots : ' + quartiles(nm)); }
  console.log('Issues :'); Object.entries(issues).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log('  ' + String(v).padStart(5) + '  ' + k));
}
else if (cmd === 'trajet' && h.scenes[arg] && h.scenes[arg2]) {
  const nb = [], nm = [], pertes = {}, jouees = {};
  let entrees = 0;
  for (let i = 0; i < N; i++) {
    let n = 0, w = 0, actif = false, vu = -1;
    const { s, r } = partie(i, auHasard, (s, sc) => {
      if (s.nbScenes === vu) return false;
      vu = s.nbScenes;
      if (sc.id === arg2 && actif) return true;
      if (sc.id === arg) { actif = true; entrees++; }
      if (actif) {
        n++; w += sc.paras.filter(p => !p.cond).reduce((t, p) => t + p.texte.split(/\s+/).length, 0);
        jouees[sc.id] = (jouees[sc.id] || 0) + 1;
      }
      return false;
    });
    if (!actif) continue;
    if (r.type === 'arret') { nb.push(n); nm.push(w); }
    else { const cle = r.type + ' : ' + s.scene; pertes[cle] = (pertes[cle] || 0) + 1; }
  }
  console.log('Parties entrées dans « ' + arg + ' » : ' + entrees + ' · arrivées à « ' + arg2 + ' » : ' + nb.length);
  if (nb.length) { console.log('Scènes : ' + quartiles(nb)); console.log('Mots (sans les paragraphes conditionnels) : ' + quartiles(nm)); }
  console.log('Parties arrêtées avant :'); Object.entries(pertes).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + String(v).padStart(5) + '  ' + k));
  console.log('Scènes jouées :'); Object.entries(jouees).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + String(v).padStart(5) + '  ' + k));
}
else if (cmd === 'affinites' && arg) {
  const vals = {};
  let n = 0;
  for (let i = 0; i < N; i++) {
    partie(i, auHasard, (s) => {
      if (s.scene !== arg) return false;
      n++; for (const [a, v] of Object.entries(s.affinites)) (vals[a] = vals[a] || []).push(v);
      return true;
    });
  }
  console.log('Parties arrivées à « ' + arg + ' » : ' + n);
  for (const [a, l] of Object.entries(vals)) console.log('  ' + a.padEnd(11) + quartiles(l));
}
else if (cmd === 'aspect' && arg && donnees.aspects[arg]) {
  const a = donnees.aspects[arg], p = a.poids || {};
  const w = {}; for (const pr of a.paires) for (const k of pr.split('+')) w[k] = 1; Object.assign(w, p.aff || {});
  const fl = Object.assign({}, p.flags || {});
  if (p.exige) for (const at of atomesCond(p.exige)) if (at.type === 'flag') fl[at.v] = Math.max(fl[at.v] || 0, 3);
  const IMAGES = { col: 'image_neige', nav: 'image_mer', vaudrenne: 'image_pluie', cloches: 'image_cloche', mine: 'image_noir' };
  if (p.cauchemar && IMAGES[p.cauchemar]) fl[IMAGES[p.cauchemar]] = 50;
  const tr = p.traits || {}, cp = p.compteurs || {};
  const gain = c => c.effets.concat(c.effetsOk).map(compilerEffet).reduce((t, f) => {
    if (f.type === 'aff') for (const [k, v] of Object.entries(f.deltas)) t += v * (w[k] ?? (v > 0 ? -0.3 : 0));
    if (f.type === 'flag' && !f.retirer) { t += fl[f.nom] || 0; if (f.nom === 'sacrifie') t += 3 * (tr.sacrifice || 0); if (f.nom === 'exploit') t += 3 * (tr.exploit || 0); }
    if (f.type === 'compte') t += f.delta * ((tr[f.nom] || 0) + (cp[f.nom] || 0));
    if (f.type === 'rel') t += (f.delta / 10) * ((tr.allies || 0) - (tr.seul || 0));
    return t;
  }, 0);
  const vise = (s, sc, v) => Math.random() < 0.2 ? auHasard(s, sc, v) : v.reduce((x, y) => gain(y) > gain(x) ? y : x);
  const gagnants = {}, cms = {}; let n = 0, eligibles = 0, best = -1e9, info = null, obtenu = 0;
  for (let i = 0; i < 1500; i++) {
    const { s } = partie(i, vise, s => !!s.aspect);
    if (!s.aspect) continue;
    n++;
    const cm = Object.keys(s.flags).find(f => /^cauchemar_/.test(f)); cms[cm] = (cms[cm] || 0) + 1;
    if (s.aspect.id === arg) obtenu++;
    const sa = scoreAspect(a, s, donnees); if (sa === null) continue;
    eligibles++;
    const l = scoresAspects(s, donnees); gagnants[l[0].id] = (gagnants[l[0].id] || 0) + 1;
    const d = sa - l[0].score; if (d > best) { best = d; info = l.slice(0, 3).map(x => x.id + ' ' + x.score.toFixed(1)).join(', ') + ' | ' + arg + ' ' + sa.toFixed(1) + ' | ' + cm; }
  }
  console.log(arg + ' : ' + n + ' parties avec Aspect, ' + eligibles + ' éligibles, obtenu ' + obtenu + ' fois');
  console.log('Premiers Cauchemars : ' + JSON.stringify(cms));
  console.log('Gagnants : ' + Object.entries(gagnants).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => k + ' ' + v).join(' · '));
  console.log('Meilleur écart : ' + best.toFixed(2) + '  (' + info + ')');
}
else {
  console.log('Usage : npm run analyse -- longueur <motif> | trajet <scène> <scène> | affinites <scène> | aspect <id>');
  process.exit(1);
}
