/* =====================================================================
   ATTRIBUTION DE L'ASPECT ET DU DÉFAUT (fin du Premier Cauchemar)
   Version du prototype : les deux affinités les plus hautes désignent une
   paire ; on tire au sort parmi les Aspects de cette paire.
   L'étape 2 remplace ce tirage par un score (affinités, exploits, secrets,
   sacrifices, Cauchemar traversé) avec un léger hasard entre ex aequo.
   ===================================================================== */
import { topAffinites } from './conditions.js';

export function attribuerAspect(s, donnees, rng = Math.random) {
  const tri = topAffinites(s);
  const cle = [tri[0], tri[1]].sort().join('+');
  const candidats = Object.values(donnees.aspects)
    .filter(a => a.paires.some(p => p.split('+').sort().join('+') === cle))
    .map(a => a.id);
  const id = candidats.length ? candidats[Math.floor(rng() * candidats.length)] : Object.keys(donnees.aspects)[0];

  let defaut;
  const allies = Object.values(s.relations).filter(r => r.score >= 10 && r.statut !== 'mort').length;
  if (s.flags.sacrifie) defaut = 'dette';
  else if ((s.compteurs.mensonge || 0) >= 3) defaut = 'langue';
  else if ((donnees.aspects[id].tags || '').includes('faim')) defaut = 'appetit';
  else if (allies === 0) defaut = 'vide';
  else defaut = donnees.defautParAffinite[tri[tri.length - 1]];

  const secret = s.flags.secret_col || s.flags.secret_nav;
  const nature = s.flags.exploit && secret && !s.flags.sacrifie ? 'divin' : (s.flags.exploit || secret) ? 'rare' : 'ordinaire';
  s.aspect = { id, nature };
  if (!s.defaut) s.defaut = defaut;   // un Défaut ne change jamais
}
