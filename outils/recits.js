#!/usr/bin/env node
/* Repère les récits décalés : un choix dont la conséquence n'est racontée
   qu'après un tirage d'événements (cible « ~reserve>suite »), ou un flag
   posé AVANT un test et raconté par une scène que l'échec atteint aussi. */
import { chargerHistoire } from './charger.js';
const h = chargerHistoire();
const S = h.scenes;
const flagsDe = l => l.map(e => e.match(/^flag (\w+)$/)).filter(Boolean).map(m => m[1]);
const lus = (sc, f) => sc ? sc.paras.filter(p => p.cond && new RegExp('flag:' + f + '\\b').test(p.cond)) : [];
const rep = { decale: [], avantTest: [] };
for (const sc of Object.values(S)) for (const c of sc.choix) {
  const F = flagsDe(c.effets), Fok = flagsDe(c.effetsOk);
  const m = c.cible.match(/^~\w+(\*\d+)?>(\w+)$/);
  if (m) for (const f of F.concat(Fok)) if (lus(S[m[2]], f).length) rep.decale.push(`${sc.id} -> ${m[2]} : ${f}`);
  if (c.test && c.sinon && S[c.sinon]) {
    // scènes atteintes depuis l'échec (2 pas)
    const vus = new Set([c.sinon]);
    let front = [c.sinon];
    for (let k = 0; k < 2; k++) { const nf = []; for (const id of front) { const x = S[id]; if (!x) continue; for (const d of x.choix.map(y => (y.cible.match(/>(\w+)$/) || [, y.cible])[1]).concat(x.suite ? [x.suite] : [])) if (S[d] && !vus.has(d)) { vus.add(d); nf.push(d); } } front = nf; }
    // La scène d'échec raconte elle-même la tentative : c'est voulu. Un texte protégé
    // par la négation d'un flag ou d'une blessure posés par l'échec est correct aussi.
    const marques = S[c.sinon].effets.concat(S[c.sinon].si.flatMap(x => x.effets), S[c.sinon].choix.flatMap(x => x.effets)).map(e => e.match(/^(flag|blessure) (\w+)/)).filter(Boolean).map(m => m[1] + ':' + m[2]);
    const expose = (id, f) => lus(S[id], f).some(p => !marques.some(k => new RegExp('!' + k + '\\b').test(p.cond)));
    for (const f of F) for (const id of vus) if (id !== c.sinon && expose(id, f)) rep.avantTest.push(`${sc.id} (échec -> ${c.sinon}) : ${f} raconté dans ${id}`);
  }
}
console.log('Récits décalés après un tirage :', rep.decale.length); rep.decale.forEach(x => console.log('  ' + x));
console.log('Flags posés avant un test et racontés après un échec :', rep.avantTest.length); rep.avantTest.forEach(x => console.log('  ' + x));
