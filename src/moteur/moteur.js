/* =====================================================================
   MOTEUR : entrée dans une scène, choix, événements tirés au hasard.
   Toutes les fonctions MODIFIENT l'état reçu : l'interface passe une copie,
   la simulation travaille directement dessus (plus rapide).
   ===================================================================== */
import { evalCond } from './conditions.js';
import { appliquerEffet } from './effets.js';
import { remplacer } from './texte.js';
import { attribuerAspect } from './aspect.js';
import { reglesPour } from './defauts.js';

export function creerMoteur(histoire, donnees, options = {}) {
  const { scenes, pools } = histoire;
  const rng = options.rng || Math.random;
  const tx = s => t => remplacer(t, s, donnees);

  /* ---------- Événements tirés au hasard ----------
     « ~reserve*2>suite » : tire 2 événements de la réserve, puis va à « suite ».
     « @retour » (dans un événement) : événement suivant, ou retour à la suite. */
  function tirerEvenement(s) {
    const cands = (pools[s.pool] || []).filter(id => !s.vus.includes(id) && evalCond(s, scenes[id].condPool, donnees));
    if (!cands.length || s.poolReste <= 0) {
      const r = s.retour; s.retour = null; s.pool = null; s.poolReste = 0; return r;
    }
    s.poolReste--;
    s.evenements = (s.evenements || 0) + 1;
    return cands[Math.floor(rng() * cands.length)];
  }

  function resoudreCible(s, cible) {
    if (!cible) return cible;
    if (cible === '@retour') return tirerEvenement(s);
    if (cible === '@tirage') {
      // Tirage au sort parmi les @tirage de la scène dont la condition est vraie ;
      // la @suite de la scène sert de secours si aucune n'est possible.
      const sc = scenes[s.scene];
      // Si toutes sont écartées, tirage parmi toutes celles qui existent.
      const existe = ((sc && sc.tirages) || []).filter(x => scenes[x.cible]);
      const ok = existe.filter(x => evalCond(s, x.cond, donnees));
      const l = ok.length ? ok : existe;
      return l.length ? l[Math.floor(rng() * l.length)].cible : sc && sc.suite;
    }
    const m = cible.match(/^~(\w+)(?:\*(\d+))?>(.+)$/);
    if (m) { s.pool = m[1]; s.poolReste = +(m[2] || 1); s.retour = m[3]; return tirerEvenement(s); }
    return cible;
  }

  /* Entre dans une scène. Renvoie { type, id } où type vaut
     null (scène normale), 'mort', 'fin', 'jalon', 'fin_acte' ou 'introuvable'. */
  function entrer(s, idDemande, texteChoix, opts = {}) {
    const id = resoudreCible(s, idDemande);
    const sc = scenes[id];
    if (!sc) return { type: 'introuvable', id: id || idDemande };
    if (!s.vus.includes(id)) s.vus.push(id);
    s.choixPrecedent = texteChoix || null;
    s.alertes = opts.alertes || [];
    s.recit = opts.recit || [];
    s.scene = id;
    s.page = 0;
    if (sc.acte) s.acte = sc.acte;
    if (sc.lieu && sc.lieu !== '?') {
      s.lieu = sc.lieu;
      if (!s.lieuxDecouverts.includes(sc.lieu)) s.lieuxDecouverts.push(sc.lieu);
    }
    // Les conditions des @si sont évaluées AVANT les effets de la scène.
    const siActifs = sc.si.filter(x => evalCond(s, x.cond, donnees));
    const t = tx(s);
    sc.effets.forEach(e => appliquerEffet(s, e, t));
    siActifs.forEach(x => x.effets.forEach(e => appliquerEffet(s, e, t)));
    if (sc.special === 'aspect') attribuerAspect(s, donnees, rng);
    if (s.flags.nature_divine && s.aspect) s.aspect.nature = 'divin';
    if (sc.journal && !opts.sansTexte) {
      const j = { titre: t(sc.journal.titre), resume: t(sc.journal.resume), acte: s.acte, lieu: s.lieu };
      s.journal.push(j);
      (s.historiqueLieux[s.lieu] = s.historiqueLieux[s.lieu] || []).push(j.titre + ' — ' + j.resume);
    }
    s.nbScenes++;
    return { type: sc.special && sc.special !== 'aspect' ? sc.special : null, id };
  }

  /* Applique un choix : effets toujours appliqués, puis test, puis effets de réussite. */
  function choisir(s, c, opts = {}) {
    const t = tx(s);
    c.effets.forEach(e => appliquerEffet(s, e, t));
    let cible = c.cible, reussi = true;
    if (c.test) {
      reussi = evalCond(s, c.test, donnees);
      if (reussi) c.effetsOk.forEach(e => appliquerEffet(s, e, t));
      else cible = c.sinon;
    }
    // Coûts automatiques du Défaut (voir defauts.js), une fois le résultat connu
    const alertes = [];
    for (const r of reglesPour(c, s.defaut && donnees.defauts[s.defaut], reussi)) {
      if (r.type !== 'cout') continue;
      if (r.blessure) appliquerEffet(s, { type: 'blessure', id: r.blessure[0], nom: r.blessure[1], description: r.blessure[2] }, t);
      if (r.alerte) alertes.push(remplacer(r.alerte, s, donnees));
    }
    // Récit immédiat du choix (lignes « + »), évalué après ses effets.
    const recit = reussi && c.recit && !opts.sansTexte ? c.recit.filter(x => evalCond(s, x.cond, donnees)).map(x => remplacer(x.texte, s, donnees)) : [];
    return entrer(s, cible, opts.sansTexte ? null : t(c.texte), Object.assign({}, opts, { alertes, recit }));
  }

  /* Choix affichés : ceux dont la condition « si » est vraie. Un choix
     « bloque » (Défaut, blessure…) reste affiché, grisé, avec sa raison. */
  const regleBloque = (s, c) => reglesPour(c, s.defaut && donnees.defauts[s.defaut]).find(r => r.type === 'bloque');
  const estBloque = (s, c) => (!!c.bloque && evalCond(s, c.bloque.cond, donnees)) || !!regleBloque(s, c);
  const raisonBloque = (s, c) => {
    if (c.bloque && evalCond(s, c.bloque.cond, donnees)) return { raison: remplacer(c.bloque.raison, s, donnees), cond: c.bloque.cond };
    const r = regleBloque(s, c); return r ? { raison: remplacer(r.raison, s, donnees), cond: 'dtag:' + r.entrave } : null;
  };
  const choixAffiches = (s, sc) => sc.choix.filter(c => evalCond(s, c.si, donnees)).map(c => { const b = raisonBloque(s, c); return { c, bloque: b ? b.raison : null, bloqueCond: b ? b.cond : null }; });
  /* Choix jouables (affichés et non bloqués) */
  const choixVisibles = (s, sc) => sc.choix.filter(c => evalCond(s, c.si, donnees) && !estBloque(s, c));

  /* Paragraphes visibles, regroupés par page (les pages vides sont sautées) */
  function pages(s, sc) {
    const res = [];
    for (let p = 0; p < sc.pages; p++) {
      const l = sc.paras.filter(x => x.page === p && evalCond(s, x.cond, donnees)).map(x => remplacer(x.texte, s, donnees));
      if (l.length) res.push(l);
    }
    return res.length ? res : [[]];
  }

  /* Cible utilisée quand aucun choix n'est visible (ne devrait pas arriver) */
  const suiteParDefaut = sc => sc.suite || (sc.choix[0] && sc.choix[0].cible) || null;

  return { scenes, pools, donnees, entrer, choisir, choixVisibles, choixAffiches, pages, suiteParDefaut };
}
