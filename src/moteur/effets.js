/* =====================================================================
   EFFETS
   aff courage+2 ruse-1          affinités cachées
   rel Nom+10 [statut] ["note"]  relation (score, statut, note)
   flag x / flag !x              poser / retirer un flag
   compte x+1                    compteur (mensonges, sacrifices…)
   souvenir|echo|eclat Nom :: description
   div texte                     divergence avec le roman
   decouvre lieu                 lieu révélé sur la carte
   lieu id                       déplace le personnage
   rang id                       change de rang
   cauchemar+1                   Cauchemar réussi
   vrainom auto                  le Sort accorde le Vrai Nom
   blessure id Nom :: description  blessure nommée (garde ses effets jusqu'à guérison)
   guerit id / guerit tout       guérit une blessure, ou toutes
   ===================================================================== */
import { AFFINITES, STATUTS, ID_RANGS, VRAIS_NOMS } from './constantes.js';
import { topAffinites } from './conditions.js';

const cache = new Map();

/* Analyse un effet. Renvoie un objet { type, … } ou { type: 'erreur', msg }. */
export function compilerEffet(e) {
  e = (e || '').trim();
  if (cache.has(e)) return cache.get(e);
  let m, r;
  if (e.startsWith('aff ')) {
    const deltas = {};
    r = { type: 'aff', deltas };
    for (const t of e.slice(4).trim().split(/\s+/)) {
      m = t.match(/^(\w+)([+-]\d+)$/);
      if (!m || !AFFINITES.includes(m[1])) { r = { type: 'erreur', msg: 'affinité invalide « ' + t + ' »' }; break; }
      deltas[m[1]] = (deltas[m[1]] || 0) + (+m[2]);
    }
  }
  else if ((m = e.match(/^rel (\S+?)([+-]\d+)(?:\s+(\S+))?(?:\s+"(.*)")?$/))) {
    if (m[3] && !STATUTS.includes(m[3])) r = { type: 'erreur', msg: 'statut inconnu « ' + m[3] + ' »' };
    else r = { type: 'rel', nom: m[1], delta: +m[2], statut: m[3] || null, note: m[4] ?? null };
  }
  else if ((m = e.match(/^flag (!?)(\w+)$/))) r = { type: 'flag', nom: m[2], retirer: !!m[1] };
  else if ((m = e.match(/^compte (\w+)([+-]\d+)$/))) r = { type: 'compte', nom: m[1], delta: +m[2] };
  else if ((m = e.match(/^(souvenir|echo|eclat) (.+?) :: (.+)$/))) r = { type: 'objet', genre: m[1], nom: m[2], description: m[3] };
  else if (e.startsWith('div ')) r = { type: 'div', texte: e.slice(4).trim() };
  else if ((m = e.match(/^decouvre (\w+)$/))) r = { type: 'decouvre', lieu: m[1] };
  else if ((m = e.match(/^lieu (\w+)$/))) r = { type: 'lieu', lieu: m[1] };
  else if ((m = e.match(/^rang (\w+)$/))) r = ID_RANGS.includes(m[1]) ? { type: 'rang', rang: m[1] } : { type: 'erreur', msg: 'rang inconnu « ' + m[1] + ' »' };
  else if ((m = e.match(/^cauchemar([+-]\d+)$/))) r = { type: 'cauchemar', delta: +m[1] };
  else if (e === 'vrainom auto') r = { type: 'vrainom' };
  else if ((m = e.match(/^blessure (\w+) (.+?) :: (.+)$/))) r = { type: 'blessure', id: m[1], nom: m[2], description: m[3] };
  else if ((m = e.match(/^guerit (\w+)$/))) r = { type: 'guerit', id: m[1] };
  else r = { type: 'erreur', msg: 'effet inconnu « ' + e + ' »' };
  cache.set(e, r);
  return r;
}

const borne = (v, a, b) => Math.max(a, Math.min(b, v));

/* Applique un effet à l'état (modifie l'état). « texte » sert aux accords {m|f}. */
export function appliquerEffet(s, e, texte) {
  const f = typeof e === 'string' ? compilerEffet(e) : e;
  const t = x => (texte ? texte(x) : x);
  switch (f.type) {
    case 'aff': for (const k in f.deltas) s.affinites[k] += f.deltas[k]; break;
    case 'rel': {
      const r = s.relations[f.nom] || { score: 0, statut: 'inconnu', note: '' };
      r.score = borne(r.score + f.delta, -100, 100);
      if (f.statut) r.statut = f.statut;
      if (f.note != null) r.note = t(f.note);
      s.relations[f.nom] = r;
      break;
    }
    case 'flag': if (f.retirer) delete s.flags[f.nom]; else s.flags[f.nom] = true; break;
    case 'compte': s.compteurs[f.nom] = (s.compteurs[f.nom] || 0) + f.delta; break;
    case 'objet': { const nom = t(f.nom); if (!s.souvenirs.some(x => x.nom === nom)) s.souvenirs.push({ type: f.genre, nom, description: t(f.description) }); break; }
    case 'div': { const d = t(f.texte); if (!s.divergences.includes(d)) s.divergences.push(d); break; }
    case 'decouvre': if (!s.lieuxDecouverts.includes(f.lieu)) s.lieuxDecouverts.push(f.lieu); break;
    case 'lieu': s.lieu = f.lieu; if (!s.lieuxDecouverts.includes(f.lieu)) s.lieuxDecouverts.push(f.lieu); break;
    case 'rang': s.rang = f.rang; break;
    case 'cauchemar': s.cauchemars += f.delta; break;
    case 'vrainom': if (!s.vraiNom) s.vraiNom = VRAIS_NOMS[topAffinites(s)[0]]; break;
    case 'blessure':
      if (!s.blessures) s.blessures = [];
      if (!s.blessures.some(b => b.id === f.id)) s.blessures.push({ id: f.id, nom: t(f.nom), description: t(f.description) });
      break;
    case 'guerit': s.blessures = f.id === 'tout' ? [] : (s.blessures || []).filter(b => b.id !== f.id); break;
  }
}
