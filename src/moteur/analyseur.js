/* =====================================================================
   ANALYSEUR DU LANGAGE DES SCÈNES (voir docs/DSL.md)
   analyser([{ nom, texte }]) → { scenes, pools, erreurs }
   Chaque erreur : { fichier, ligne, msg }.
   ===================================================================== */
import { compilerCond } from './conditions.js';
import { compilerEffet } from './effets.js';
import { TONS, SPECIAUX } from './constantes.js';

const DIRECTIVES = ['lieu', 'acte', 'journal', 'effets', 'special', 'suite', 'pool', 'condpool', 'si', 'tirage', 'combat'];

export function analyser(fichiers) {
  const scenes = {}, pools = {}, erreurs = [];
  for (const { nom, texte } of fichiers) analyserFichier(nom, texte, scenes, pools, erreurs);
  return { scenes, pools, erreurs };
}

function verifCond(cond, err) {
  if (!cond) return;
  for (const e of compilerCond(cond).erreurs) err('condition « ' + cond + ' » : ' + e);
}
function verifEffet(e, err) {
  const f = compilerEffet(e);
  if (f.type === 'erreur') err(f.msg);
}

function analyserFichier(fichier, texte, scenes, pools, erreurs) {
  let cur = null, page = 0;
  const lignes = texte.split(/\r?\n/);
  for (let n = 0; n < lignes.length; n++) {
    const ligne = n + 1;
    const err = msg => erreurs.push({ fichier, ligne, scene: cur && cur.id, msg });
    const l = lignes[n].replace(/\s+$/, '');
    if (!l.trim() || l.trim().startsWith('#')) continue;

    if (l.startsWith('=== ')) {
      const id = l.slice(4).trim();
      if (!/^\w+$/.test(id)) err('identifiant de scène invalide « ' + id + ' »');
      if (scenes[id]) err('scène en double « ' + id + ' » (déjà dans ' + scenes[id].fichier + ')');
      cur = { id, fichier, ligne, paras: [], choix: [], effets: [], si: [], tirages: [], pages: 1 };
      scenes[id] = cur; page = 0;
      continue;
    }
    if (!cur) { err('texte hors de toute scène'); continue; }

    if (l.trim() === '---') { page++; cur.pages = page + 1; continue; }

    if (l.startsWith('@')) {
      const sp = l.indexOf(' ');
      const k = sp < 0 ? l.slice(1) : l.slice(1, sp);
      const v = sp < 0 ? '' : l.slice(sp + 1).trim();
      if (!DIRECTIVES.includes(k)) { err('directive inconnue « @' + k + ' »'); continue; }
      if (k === 'combat') cur.combat = true;
      else if (k === 'lieu') cur.lieu = v;
      else if (k === 'acte') cur.acte = v;
      else if (k === 'journal') {
        // Séparateur « | » entouré d'espaces (les accords {m|f} contiennent aussi « | »)
        const j = v.indexOf(' | ');
        cur.journal = j < 0 ? { titre: v, resume: '' } : { titre: v.slice(0, j).trim(), resume: v.slice(j + 3).trim() };
      }
      else if (k === 'effets') for (const e of v.split(' ; ')) { verifEffet(e, err); cur.effets.push(e.trim()); }
      else if (k === 'special') {
        const sp2 = v.indexOf(' ');
        cur.special = sp2 < 0 ? v : v.slice(0, sp2);
        cur.specialArg = sp2 < 0 ? '' : v.slice(sp2 + 1).trim();
        if (!SPECIAUX.includes(cur.special)) err('@special inconnu « ' + cur.special + ' »');
        if (cur.special === 'fin_acte' && !/^\d$/.test(cur.specialArg)) err('@special fin_acte attend un numéro d’acte');
        if ((cur.special === 'fin' || cur.special === 'jalon') && !cur.specialArg) err('@special ' + cur.special + ' attend un titre');
      }
      else if (k === 'suite') cur.suite = v;
      else if (k === 'pool') { cur.pool = v; (pools[v] = pools[v] || []).push(cur.id); }
      else if (k === 'condpool') { cur.condPool = v; verifCond(v, err); }
      else if (k === 'tirage') {
        // @tirage cible | condition   (condition facultative)
        const j = v.indexOf(' | ');
        const x = { cible: (j < 0 ? v : v.slice(0, j)).trim(), cond: j < 0 ? null : v.slice(j + 3).trim() };
        if (!/^\w+$/.test(x.cible)) err('@tirage : cible invalide « ' + x.cible + ' »');
        verifCond(x.cond, err);
        cur.tirages.push(x);
      }
      else if (k === 'si') {
        const j = v.indexOf(' :: ');
        if (j < 0) { err('@si sans « :: »'); continue; }
        const x = { cond: v.slice(0, j).trim(), effets: v.slice(j + 4).split(' ; ').map(e => e.trim()) };
        verifCond(x.cond, err); x.effets.forEach(e => verifEffet(e, err));
        cur.si.push(x);
      }
      continue;
    }

    if (l.startsWith('* ')) {
      const fl = l.indexOf(' -> '), barre = l.indexOf(' | ');
      if (fl < 0 || barre < 0 || barre > fl) { err('choix mal formé (attendu « * ton | texte -> cible »)'); continue; }
      const ch = { ton: l.slice(2, barre).trim(), texte: l.slice(barre + 3, fl).trim(), effets: [], effetsOk: [], si: null, test: null, sinon: null, ligne };
      if (!TONS.includes(ch.ton)) err('ton inconnu « ' + ch.ton + ' »');
      const segs = l.slice(fl + 4).split(' ; ');
      ch.cible = segs.shift().trim();
      for (const sg of segs) {
        const t = sg.trim();
        if (!t) continue;
        if (t.startsWith('si ')) { if (ch.si) err('deux « si » dans un même choix : les combiner avec « & »'); ch.si = t.slice(3).trim(); verifCond(ch.si, err); }
        else if (t.startsWith('bloque ')) {
          // bloque condition :: raison   (choix affiché grisé, avec la raison)
          const k2 = t.indexOf(' :: ');
          if (k2 < 0) { err('« bloque » sans « :: raison »'); continue; }
          ch.bloque = { cond: t.slice(7, k2).trim(), raison: t.slice(k2 + 4).trim() };
          verifCond(ch.bloque.cond, err);
        }
        else if (t.startsWith('test ')) {
          const k2 = t.indexOf(' sinon ');
          if (k2 < 0) { err('« test » sans « sinon »'); continue; }
          ch.test = t.slice(5, k2).trim(); ch.sinon = t.slice(k2 + 7).trim();
          verifCond(ch.test, err);
        }
        else { verifEffet(t, err); (ch.test ? ch.effetsOk : ch.effets).push(t); }
      }
      cur.choix.push(ch);
      continue;
    }

    if (l.startsWith('+ ')) {
      // + texte  /  + ?condition :: texte   : récit immédiat du choix précédent
      // (affiché en tête de la scène suivante ; seulement si le test réussit).
      const ch = cur.choix[cur.choix.length - 1];
      if (!ch) { err('récit « + » sans choix au-dessus'); continue; }
      let t = l.slice(2).trim(), cond = null;
      if (t.startsWith('?')) {
        const j = t.indexOf(' :: ');
        if (j < 0) { err('récit conditionnel sans « :: »'); continue; }
        cond = t.slice(1, j).trim(); verifCond(cond, err); t = t.slice(j + 4).trim();
      }
      (ch.recit = ch.recit || []).push({ cond, texte: t });
      continue;
    }

    if (l.startsWith('?')) {
      const j = l.indexOf(' :: ');
      if (j < 0) { err('paragraphe conditionnel sans « :: »'); continue; }
      const cond = l.slice(1, j).trim();
      verifCond(cond, err);
      cur.paras.push({ cond, texte: l.slice(j + 4).trim(), page });
      continue;
    }
    cur.paras.push({ cond: null, texte: l.trim(), page });
  }
}
