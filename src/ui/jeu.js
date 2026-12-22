/* =====================================================================
   DÉROULEMENT DU JEU : écran titre, création du personnage, scènes,
   pages, choix, mort, bilans d'acte, jalons et fins.
   ===================================================================== */
import { $, el, clamp, toast, hasard } from '../dom.js';
import { ctx } from '../contexte.js';
import { nouvelEtat, copier } from '../moteur/etat.js';
import { remplacer, capacite } from '../moteur/texte.js';
import { topAffinites, atomesCond } from '../moteur/conditions.js';
import { RANGS, ACTES, TONS, NATURES, ROMAINS, TITRES_ACTES, TITRES, DEPARTS } from '../moteur/constantes.js';
import { Sauvegarde, Fins, CLE_AUTO } from '../sauvegarde.js';
import { Param } from '../parametres.js';
import { Son } from '../audio/son.js';
import { changerAmbiance } from './ambiance.js';
import { majPanneau } from './panneau.js';
import { Modales } from './modales.js';

const tx = t => remplacer(t, ctx.G, ctx.donnees);
const rangInfo = id => RANGS.find(r => r.id === id) || RANGS[0];
let ecritureEnCours = null;

/* ---------- Écrans ---------- */
export function ecran(nom) {
  for (const id of ['ecranTitre', 'jeu', 'ecranMort', 'ecranFin']) $(id).classList.add('cache');
  $({ titre: 'ecranTitre', jeu: 'jeu', mort: 'ecranMort', fin: 'ecranFin' }[nom]).classList.remove('cache');
}

function majBarre() {
  const G = ctx.G, li = ctx.donnees.lieux[G.lieu], parts = [];
  if (G.identite.nom) parts.push('<b>' + G.identite.nom.replace(/[<>&"]/g, '') + '</b>');
  parts.push(tx(rangInfo(G.rang).nom));
  if (ACTES[G.acte]) parts.push(ACTES[G.acte]);
  if (li) parts.push(li.nom);
  $('bInfo').innerHTML = parts.join(' · ');
}

/* ---------- Machine à écrire (un toucher affiche tout) ---------- */
function ecrire(paragraphes, fin) {
  const zone = $('texte'); zone.innerHTML = ''; $('choix').innerHTML = '';
  if (ecritureEnCours) ecritureEnCours.stop();
  const blocs = paragraphes.map(t => {
    let cls = null, contenu = t;
    const m = t.match(/^\[\[([\s\S]*)\]\]$/);
    if (m) { cls = 'sort'; contenu = m[1].trim(); }
    else if (t.startsWith('> ')) { cls = 'joueur'; contenu = t.slice(2); }
    else if (t.startsWith('!! ')) { cls = 'alerte'; contenu = '⛓ ' + t.slice(3); }
    const p = el('p', cls); zone.appendChild(p); return { p, contenu };
  });
  let bi = 0, ci = 0, fini = false, h = null;
  const total = () => {
    if (fini) return; fini = true; clearInterval(h);
    blocs.forEach(b => (b.p.textContent = b.contenu));
    $('indice').textContent = ''; zone.onclick = null; ecritureEnCours = null;
    fin && fin();
  };
  const vit = [1, 2, 4, 9, 99999][clamp(Param.v.vitesse, 0, 4)];
  if (vit > 9000) { total(); return; }
  $('indice').textContent = 'Toucher le texte pour tout afficher';
  h = setInterval(() => {
    for (let k = 0; k < vit; k++) {
      if (bi >= blocs.length) { total(); return; }
      const b = blocs[bi]; ci++; b.p.textContent = b.contenu.slice(0, ci);
      if (ci >= b.contenu.length) { bi++; ci = 0; }
    }
  }, 16);
  zone.onclick = total;
  ecritureEnCours = { stop() { fini = true; clearInterval(h); } , total };
}

/* Fait défiler jusqu'aux choix s'ils sont sous le bas de l'écran (téléphone) */
function montrerChoix() {
  const sc = $('scene'), z = $('choix');
  requestAnimationFrame(() => {
    const haut = z.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    if (haut > sc.clientHeight * 0.55) sc.scrollTo({ top: sc.scrollTop + haut - sc.clientHeight * 0.3, behavior: 'smooth' });
  });
}

function bouton(txt, ton, fn, opts = {}) {
  const b = el('button', 'choix' + (opts.bloque ? ' choix-bloque' : ''));
  const tete = el('span', 'tete');
  tete.appendChild(el('span', 'ton ton-' + ton, ton === 'special' ? '✦' : ton));
  for (const [ic, titre] of opts.icones || []) { const i = el('span', 'icone', ic); i.title = titre; i.setAttribute('aria-label', titre); tete.appendChild(i); }
  b.appendChild(tete);
  const corps = el('span', 'corps');
  corps.appendChild(el('span', null, txt));
  if (opts.bloque) corps.appendChild(el('span', 'raison', opts.bloque));
  b.appendChild(corps);
  if (opts.bloque) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
  b.onclick = () => { if (b.disabled) return; b.disabled = true; Son.clic(); fn(); };
  $('choix').appendChild(b);
  return b;
}

/* Icônes discrètes d'un choix : combat, Aspect, Défaut ou blessure qui bloque.
   Elles ne disent jamais si le choix est le bon. */
const ATOMES_ASPECT = ['famille', 'aspect', 'atag', 'nature'];
function iconesChoix(sc, c, bloqueCond) {
  const l = [];
  if (sc.combat) l.push(['⚔', 'Combat']);
  if (atomesCond(c.si).some(a => ATOMES_ASPECT.includes(a.type))) l.push(['✦', 'Ton Aspect']);
  if (bloqueCond) {
    const t = atomesCond(bloqueCond).map(a => a.type);
    if (t.includes('defaut') || t.includes('dtag')) l.push(['⛓', 'Ton Défaut']);
    else if (t.includes('blessure')) l.push(['🩸', 'Une blessure']);
  }
  return l;
}

/* ---------- Scène ---------- */
export function afficherScene(animer = true) {
  const G = ctx.G, sc = ctx.histoire.scenes[G.scene];
  ecran('jeu'); majBarre(); majPanneau();
  const li = ctx.donnees.lieux[G.lieu];
  changerAmbiance(li ? li.amb : 'neant');
  $('lieuTitre').textContent = (li ? li.nom + ' — ' : '') + (ACTES[G.acte] || '');
  $('sceneInner').dataset.scene = G.scene || '';
  if (!sc) return;
  const pages = ctx.moteur.pages(G, sc);
  const p = clamp(G.page || 0, 0, pages.length - 1);
  const paras = (p === 0 && G.choixPrecedent ? ['> ' + G.choixPrecedent] : []).concat(p === 0 ? (G.alertes || []).map(a => '!! ' + a) : [], p === 0 ? (G.recit || []) : [], pages[p]);
  $('pagination').textContent = pages.length > 1 ? 'Page ' + (p + 1) + ' / ' + pages.length : '';
  $('scene').scrollTop = 0;
  ecrire(paras, () => {
    if (p < pages.length - 1) {
      bouton('Suite', 'special', () => { Son.page(); ctx.G.page = p + 1; Sauvegarde.auto(); afficherScene(true); });
      montrerChoix();
    } else afficherChoix(sc);
  });
  if (!animer && ecritureEnCours) ecritureEnCours.total();
}

function afficherChoix(sc) {
  const G = ctx.G;
  $('choix').innerHTML = '';
  if (sc.special === 'fin_acte') { bouton("Fin de l'Acte " + ROMAINS[+sc.specialArg] + ' — voir le bilan', 'special', () => Bilan.acte(+sc.specialArg, sc.suite)); return montrerChoix(); }
  if (sc.special === 'jalon') { bouton('Voir le bilan', 'special', () => Bilan.jalon(tx(sc.specialArg), sc.suite)); return montrerChoix(); }
  if (sc.special === 'fin') { bouton('Voir la fin', 'special', () => Bilan.fin(tx(sc.specialArg))); return montrerChoix(); }
  const aff = ctx.moteur.choixAffiches(G, sc);
  aff.forEach(({ c, bloque, bloqueCond }) => bouton(tx(c.texte), TONS.includes(c.ton) ? c.ton : 'prudent', () => jouerChoix(c), { bloque, icones: iconesChoix(sc, c, bloqueCond) }));
  if (!aff.some(x => !x.bloque)) bouton('Continuer', 'special', () => aller(ctx.moteur.suiteParDefaut(sc)));
  montrerChoix();
}

/* Applique un choix sur une copie de l'état, puis affiche le résultat */
function jouerChoix(c) {
  const s = copier(ctx.G);
  traiter(s, ctx.moteur.choisir(s, c));
}
export function aller(id) {
  const s = copier(ctx.G);
  traiter(s, ctx.moteur.entrer(s, id, null));
}
function traiter(s, r) {
  const avant = ctx.G;
  if (r.type === 'introuvable') { toast('Scène introuvable : ' + r.id); afficherScene(false); return; }
  ctx.G = s;
  if (r.type === 'mort') { Son.mort(); afficherMort(); return; }   // pas de sauvegarde auto : on peut revenir avant ce choix
  if (r.type === 'fin') { Fins.enregistrer(r.id); Son.fin(); }
  if (!avant.aspect && s.aspect) Son.aspect();
  else if (avant.rang !== s.rang) Son.rang();
  Sauvegarde.auto();
  afficherScene(true);
}

function afficherMort() {
  ecran('mort'); changerAmbiance('mort');
  const sc = ctx.histoire.scenes[ctx.G.scene], z = $('mortTexte'); z.innerHTML = '';
  (ctx.G.alertes || []).forEach(a => z.appendChild(el('p', 'alerte', '⛓ ' + a)));
  $('ecranMort').scrollTop = 0;
  ctx.moteur.pages(ctx.G, sc).flat().forEach(t => { const m = t.match(/^\[\[([\s\S]*)\]\]$/); z.appendChild(el('p', m ? 'sort' : null, m ? m[1] : t)); });
}

/* ---------- Bilans : fin d'acte, jalon, fin ---------- */
export const Bilan = {
  titre() { return tx(TITRES[topAffinites(ctx.G)[0]]); },
  recap(z) {
    const G = ctx.G; z.innerHTML = '';
    const h = t => z.appendChild(el('h4', null, t)), p = t => z.appendChild(el('div', null, t));
    h('Rang atteint'); p(tx(rangInfo(G.rang).nom) + ' · Cauchemars réussis : ' + G.cauchemars + (G.vraiNom ? ' · Vrai Nom : ' + G.vraiNom : ''));
    const a = G.aspect && ctx.donnees.aspects[G.aspect.id], d = G.defaut && ctx.donnees.defauts[G.defaut];
    if (a) {
      h('Aspect'); p(a.nom + ' (rang ' + rangInfo(G.rang).aspect + ', ' + NATURES[G.aspect.nature].toLowerCase() + ') — ' + tx(a.desc));
      const c = capacite(a, G.rang); if (c) { h('Capacité actuelle'); p(tx(c[0]) + ' — ' + tx(c[1])); }
    }
    if (d) { h('Défaut'); p(tx(d.nom) + ' — ' + tx(d.desc)); }
    if ((G.blessures || []).length) { h('Blessures'); G.blessures.forEach(b => p(b.nom + ' — ' + b.description)); }
    if (G.souvenirs.length) { h('Souvenirs, Échos et éclats'); G.souvenirs.forEach(s => p(s.nom + ' — ' + s.description)); }
    const rel = Object.entries(G.relations);
    h('Alliés'); p(rel.filter(([, r]) => r.statut === 'allié').map(([n]) => n).join(', ') || 'Aucun');
    h('Ennemis et rivaux'); p(rel.filter(([, r]) => r.statut === 'ennemi' || r.statut === 'rival').map(([n]) => n).join(', ') || 'Aucun');
    h('Morts'); p(rel.filter(([, r]) => r.statut === 'mort').map(([n]) => n).join(', ') || 'Aucun');
    h('Divergences avec le roman'); p(G.divergences.join(' · ') || 'Aucune');
  },
  boutons(liste) {
    const z = $('finBoutons'); z.innerHTML = '';
    liste.forEach(([t, fn]) => { const x = el('button', 'btn', t); x.onclick = () => { Son.clic(); fn(); }; z.appendChild(x); });
    const f = z.querySelector('button'); if (f) f.focus({ preventScroll: true });
  },
  entete(sur, ambiance) {
    ecran('fin'); changerAmbiance(ambiance);
    $('finSur').textContent = sur;
    $('finTitre').textContent = (ctx.G.identite.nom || '').toUpperCase() + ', ' + this.titre();
    this.recap($('finRecap'));
    $('ecranFin').scrollTop = 0;
  },
  acte(n, suite) {
    this.entete("FIN DE L'ACTE " + ROMAINS[n] + ' — ' + (TITRES_ACTES[n] || ''), n <= 2 ? 'ville_nuit' : 'temple');
    this.boutons([
      ["Commencer l'Acte " + ROMAINS[n + 1], () => aller(suite)],
      ['Sauvegarder ou exporter', () => Modales.sauvegardes(true)],
      ['Relire la dernière scène', () => afficherScene(false)],
      ['Écran titre', () => Titre.afficher()]
    ]);
  },
  jalon(titre, suite) {
    this.entete('JALON — ' + titre.toUpperCase(), 'temple');
    const sc = ctx.histoire.scenes[suite], t = sc && ACTES[sc.acte];
    this.boutons([
      ['Continuer' + (t ? ' : ' + t : ''), () => aller(suite)],
      ['Sauvegarder ou exporter', () => Modales.sauvegardes(true)],
      ['Relire la dernière scène', () => afficherScene(false)]
    ]);
  },
  fin(titre) {
    this.entete('FIN — ' + titre.toUpperCase(), 'cendres');
    const l = Fins.liste().filter(id => ctx.fins.some(f => f[0] === id));
    $('finRecap').appendChild(el('h4', null, 'Fins découvertes'));
    $('finRecap').appendChild(el('div', null, l.length + ' sur ' + ctx.fins.length + '. Rejoue pour découvrir les autres : d’autres Cauchemars, d’autres alliances, d’autres Aspects.'));
    $('finRecap').appendChild(el('div', 'note', 'Cette fin est définitive : l’histoire de ce personnage s’arrête ici.'));
    this.boutons([['Nouvelle partie', () => Intro.demarrer()], ['Relire la dernière scène', () => afficherScene(false)], ['Écran titre', () => Titre.afficher()]]);
  }
};

/* ---------- Création du personnage (racontée) ---------- */
export const Intro = {
  pages: [
    { texte: ["Avant le Sort, il y avait une vie. Petite, sans doute. Ordinaire, sûrement. Mais elle était à toi.", "L'hiver tombe sur NQSC comme un couvercle. Les écrans des carrefours répètent les mêmes chiffres : nouvelles infections, nouveaux Éveillés, nouveaux morts. Tu as appris à ne plus les lire.", "Quand tu repenses à l'endroit d'où tu viens, qu'est-ce qui te revient en premier ?"],
      choix: [
        ["La pluie grasse des Périphéries, les rations comptées, les ruelles où l'on ne se retourne pas.", 'peripherie'],
        ["Un appartement étroit des quartiers centraux, des parents épuisés, un avenir tracé à la règle.", 'ville'],
        ["Les dortoirs gris d'un orphelinat d'État, les règles, et les plus grands qui font la loi.", 'orphelinat'],
        ["Une maison trop calme des Hauts-Quartiers, au service d'un Clan Héritier. Le confort, et le poids des attentes.", 'vassal']
      ], appliquer: v => (ctx.G.identite.origine = v) },
    { texte: ["Ce matin-là, le miroir fêlé de la salle d'eau te renvoie un visage pâle, des cernes qui ne partent plus. Tu te reconnais à peine.", "Qui te regarde dans ce miroir ?"],
      choix: [["Un jeune homme qui fait semblant d'aller bien.", 'homme'], ["Une jeune femme qui fait semblant d'aller bien.", 'femme'], ["Quelqu'un que les autres ont du mal à ranger dans une case. Tant pis pour eux.", 'non-binaire']],
      appliquer: v => (ctx.G.identite.genre = v) },
    { texte: ["On dit que le Sort préfère les jeunes. Les chaînes d'info adorent le répéter. Tu as toujours trouvé ça abstrait.", "Quel âge as-tu, cet hiver ?"],
      choix: [["Quinze ans. Trop jeune pour qu'on t'écoute, assez vieux pour qu'on t'exploite.", 15], ["Seize ans. L'âge où tout commence, paraît-il.", 16], ["Dix-sept ans. Presque sorti de la zone à risque. Presque.", 17]],
      appliquer: v => (ctx.G.identite.age = v) },
    { texte: ["Quelque part sous ta peau, quelque chose d'ancien a déjà commencé à t'écouter. Il connaît ton nom. Pas le vrai, pas encore. Celui qu'on t'a donné.", "Comment t'appelles-tu ?"], nom: true }
  ],
  i: 0,
  noms: ['Ilya', 'Mara', 'Ren', 'Sacha', 'Noor', 'Elio', 'Lysa', 'Kael', 'Yuna', 'Dorian', 'Ines', 'Taro'],
  demarrer() { this.i = 0; ctx.G = nouvelEtat(); Modales.fermer(); this.page(); },
  page() {
    const p = this.pages[this.i];
    ecran('jeu'); majBarre(); majPanneau();
    changerAmbiance('neant');
    $('lieuTitre').textContent = 'Prologue';
    $('pagination').textContent = '';
    $('sceneInner').dataset.scene = 'intro_' + this.i;
    ecrire(p.texte, () => {
      const zc = $('choix'); zc.innerHTML = '';
      if (p.nom) {
        const f = el('div', 'champ-nom');
        const inp = el('input'); inp.type = 'text'; inp.maxLength = 30; inp.placeholder = 'Ton prénom'; inp.autocomplete = 'off'; inp.id = 'champNom'; inp.setAttribute('aria-label', 'Ton prénom');
        const ok = el('button', 'btn petit', 'Valider'); ok.type = 'button'; ok.id = 'validerNom';
        const alea = el('button', 'btn petit', 'Au hasard'); alea.type = 'button';
        const valider = () => { const n = inp.value.trim().replace(/\s+/g, ' ').slice(0, 30); if (!n) { inp.focus(); return; } Son.clic(); this.finir(n); };
        ok.onclick = valider; alea.onclick = () => { inp.value = hasard(this.noms); };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); valider(); } });
        f.append(inp, ok, alea); zc.appendChild(f);
        if (!matchMedia('(pointer: coarse)').matches) inp.focus();
      } else {
        p.choix.forEach(([t, v]) => {
          const b = el('button', 'choix'); b.appendChild(el('span', null, t));
          b.onclick = () => { Son.clic(); p.appliquer(v); this.i++; this.page(); };
          zc.appendChild(b);
        });
      }
      montrerChoix();
    });
  },
  finir(nom) {
    const G = ctx.G;
    G.identite.nom = nom;
    G.journal.push({ titre: 'Un nom', resume: nom + ', ' + G.identite.age + ' ans.', acte: 'prologue', lieu: null });
    const s = copier(G);
    traiter(s, ctx.moteur.entrer(s, DEPARTS[s.identite.origine] || DEPARTS.ville, null));
  }
};

/* ---------- Écran titre ---------- */
export const Titre = {
  afficher() {
    ecran('titre'); changerAmbiance('neant'); Modales.fermer();
    $('tContinuer').disabled = !Sauvegarde.lire(CLE_AUTO);
    const l = Fins.liste().filter(id => ctx.fins.some(f => f[0] === id));
    $('tCompteur').textContent = 'Fins découvertes : ' + l.length + ' / ' + ctx.fins.length;
    $('tVersion').textContent = 'Version du ' + (typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'développement');
    $('tFins').textContent = 'Fins découvertes (' + l.length + '/' + ctx.fins.length + ')';
  }
};

/* Charge un état (sauvegarde ou import) et reprend la partie */
export function reprendre(etat) {
  const sc = ctx.histoire.scenes[etat.scene];
  if (!sc) { toast('Cette sauvegarde pointe vers une scène qui n’existe plus.'); return false; }
  ctx.G = etat;
  if (sc.special === 'mort') afficherMort(); else afficherScene(false);
  return true;
}

/* ---------- Clavier : 1 à 9 pour choisir, Espace pour afficher tout le texte ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('jeu').classList.contains('cache') || !$('modale').classList.contains('cache')) return;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === ' ' && ecritureEnCours) { e.preventDefault(); ecritureEnCours.total(); return; }
  if (/^[1-9]$/.test(e.key)) { const b = $('choix').querySelectorAll('button.choix')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
});
