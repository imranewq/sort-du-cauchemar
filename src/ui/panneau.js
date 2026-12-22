/* =====================================================================
   PANNEAU : Personnage, Carte (par monde), Journal
   ===================================================================== */
import { $, el } from '../dom.js';
import { ctx } from '../contexte.js';
import { RANGS, NATURES, ACTES, ORIGINES, GENRES } from '../moteur/constantes.js';
import { remplacer, capacite } from '../moteur/texte.js';
import { Param } from '../parametres.js';
import { Son } from '../audio/son.js';

const NS = 'http://www.w3.org/2000/svg';
let onglet = 'perso', mondeCarte = null, dernierLieu = null;
const tx = t => remplacer(t, ctx.G, ctx.donnees);
const mobile = () => matchMedia('(max-width: 900px)').matches;

export function ouvrirPanneau(quel) {
  const dejaOuvert = mobile() ? $('cote').classList.contains('ouvert') : !$('corps').classList.contains('sansCote');
  if (dejaOuvert && onglet === quel) { fermerPanneau(); return; }
  onglet = quel;
  if (mobile()) $('cote').classList.add('ouvert');
  else { Param.v.coteFerme = false; Param.sauver(); }
  $('corps').classList.remove('sansCote');
  majPanneau();
}
export function fermerPanneau() {
  if (mobile()) $('cote').classList.remove('ouvert');
  else { $('corps').classList.add('sansCote'); Param.v.coteFerme = true; Param.sauver(); }
  majPanneau();
}

export function majPanneau() {
  document.querySelectorAll('#onglets button[data-o]').forEach(b => b.classList.toggle('actif', b.dataset.o === onglet));
  const ouvert = mobile() ? $('cote').classList.contains('ouvert') : !$('corps').classList.contains('sansCote');
  for (const [id, o] of [['bPerso', 'perso'], ['bCarte', 'carte'], ['bJournal', 'journal']]) $(id).classList.toggle('actif', ouvert && onglet === o);
  const z = $('contenuCote'); z.innerHTML = '';
  if (onglet === 'perso') perso(z); else if (onglet === 'carte') carte(z); else journal(z);
}

export function initPanneau() {
  document.querySelectorAll('#onglets button[data-o]').forEach(b => (b.onclick = () => { Son.clic(); onglet = b.dataset.o; majPanneau(); }));
  $('fermerCote').onclick = () => { Son.clic(); fermerPanneau(); };
}

const bloc = (z, t) => { const b = el('div', 'bloc'); b.appendChild(el('h4', null, t)); z.appendChild(b); return b; };
const carteInfo = (parent, nom, desc, cls) => { const c = el('div', 'carteInfo' + (cls ? ' ' + cls : '')); c.appendChild(el('b', null, nom)); if (desc) c.appendChild(el('div', 'd', desc)); parent.appendChild(c); return c; };

/* ---------- Personnage ---------- */
function perso(z) {
  const G = ctx.G, id = G.identite;
  carteInfo(bloc(z, 'Identité'), id.nom || '—', [GENRES[id.genre], id.age ? id.age + ' ans' : '', ORIGINES[id.origine]].filter(Boolean).join(' · '));
  const rang = RANGS.find(r => r.id === G.rang) || RANGS[0];
  carteInfo(bloc(z, 'Rang'), tx(rang.nom), 'Cauchemars réussis : ' + G.cauchemars + ' · Vrai Nom : ' + (G.vraiNom || 'inconnu'));
  const a = G.aspect && ctx.donnees.aspects[G.aspect.id];
  const b2 = bloc(z, 'Aspect');
  if (a) { const c = carteInfo(b2, a.nom, tx(a.desc)); const r = el('div', 'd', 'Rang : ' + rang.aspect + ' · ' + NATURES[G.aspect.nature]); r.style.cssText = 'color:var(--sort);margin-top:6px'; c.appendChild(r); }
  else b2.appendChild(el('div', 'vide', 'Aucun. Le Sort te l’accordera si tu survis à ton Premier Cauchemar.'));
  const d = G.defaut && ctx.donnees.defauts[G.defaut];
  const b3 = bloc(z, 'Défaut');
  if (d) { const c = carteInfo(b3, tx(d.nom), tx(d.desc)); const n = el('div', 'd', 'Un Défaut ne change jamais, quel que soit ton rang.'); n.style.marginTop = '6px'; c.appendChild(n); }
  else b3.appendChild(el('div', 'vide', 'Inconnu… pour l’instant.'));
  const bb = bloc(z, 'Blessures');
  if ((G.blessures || []).length) G.blessures.forEach(b => carteInfo(bb, '🩸 ' + b.nom, b.description));
  else bb.appendChild(el('div', 'vide', 'Aucune. Pour l’instant.'));
  const b4 = bloc(z, 'Capacités');
  if (a) {
    const iRang = RANGS.findIndex(r => r.id === G.rang);
    RANGS.forEach((r, i) => {
      if (r.id === 'divin' && G.rang !== 'divin') return;
      const [nom, desc] = capacite(a, r.id) || ['???', ''];
      if (i <= iRang) carteInfo(b4, tx(nom) + ' (' + r.aspect + ')', tx(desc));
      else carteInfo(b4, '🔒 ' + (i === iRang + 1 ? tx(nom) : '???') + ' (' + r.aspect + ')', 'Se débloque au rang ' + r.aspect + '.', 'capa-verrou');
    });
  } else b4.appendChild(el('div', 'vide', 'Aucune.'));
  const lib = { souvenir: 'Souvenirs', echo: 'Échos', eclat: "Éclats d'âme" };
  for (const t of ['souvenir', 'echo', 'eclat']) {
    const b = bloc(z, lib[t]), l = G.souvenirs.filter(s => s.type === t);
    if (l.length) l.forEach(s => carteInfo(b, s.nom, s.description)); else b.appendChild(el('div', 'vide', 'Aucun.'));
  }
}

/* ---------- Carte ---------- */
function mondesConnus() {
  const vus = new Set(ctx.G.lieuxDecouverts.map(id => (ctx.donnees.lieux[id] || {}).monde).filter(Boolean));
  if (!vus.size) vus.add('eveil');
  return Object.entries(ctx.donnees.mondes).filter(([id]) => vus.has(id) || id === 'eveil');
}
function groupeVu(monde) {
  const l = ctx.G.lieuxDecouverts.map(id => ctx.donnees.lieux[id]).find(x => x && x.monde === monde && x.groupe);
  return l ? l.groupe : null;
}
const n = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

function carte(z) {
  const G = ctx.G, lieux = ctx.donnees.lieux, li = lieux[G.lieu];
  const dispo = mondesConnus().map(m => m[0]);
  // La carte suit le personnage : elle revient sur son monde quand il change de lieu.
  if (G.lieu !== dernierLieu) { dernierLieu = G.lieu; mondeCarte = null; }
  if (!mondeCarte || !dispo.includes(mondeCarte)) mondeCarte = li && dispo.includes(li.monde) ? li.monde : dispo[0];
  const nav = el('div', 'mondes');
  mondesConnus().forEach(([id, nom]) => { const b = el('button', id === mondeCarte ? 'actif' : '', nom); b.onclick = () => { mondeCarte = id; majPanneau(); }; nav.appendChild(b); });
  z.appendChild(nav);
  const grp = groupeVu(mondeCarte);
  const svg = n('svg', { viewBox: '0 0 400 300', id: 'carteSvg', role: 'img', 'aria-label': 'Carte : ' + ctx.donnees.mondes[mondeCarte] });
  svg.innerHTML = decor(mondeCarte, grp);
  const info = el('div', 'carteInfo'); info.appendChild(el('div', 'd', 'Touche un lieu découvert pour voir ce qui s’y est passé.'));
  for (const [id, l] of Object.entries(lieux)) {
    if (l.monde !== mondeCarte || (l.groupe && grp && l.groupe !== grp)) continue;
    const connu = G.lieuxDecouverts.includes(id), ici = G.lieu === id;
    const g = n('g', { class: 'noeud' });
    if (connu) {
      if (ici) g.appendChild(n('circle', { cx: l.x, cy: l.y, r: 11, fill: 'none', stroke: '#9cc4ff', 'stroke-width': 2, class: 'actuel' }));
      g.appendChild(n('circle', { cx: l.x, cy: l.y, r: 6, fill: ici ? '#9cc4ff' : '#d9b45a' }));
      const t = n('text', { x: l.x, y: l.y - 13, 'text-anchor': 'middle', fill: ici ? '#cfe1ff' : '#e4dfd3', 'font-size': 10, 'font-family': 'Georgia, serif' }); t.textContent = l.nom; g.appendChild(t);
    } else {
      g.appendChild(n('circle', { cx: l.x, cy: l.y, r: 14, fill: '#8a8f9c', opacity: 0.12 }));
      const t = n('text', { x: l.x, y: l.y + 4, 'text-anchor': 'middle', fill: '#5d6170', 'font-size': 11 }); t.textContent = '?'; g.appendChild(t);
    }
    g.appendChild(n('circle', { cx: l.x, cy: l.y, r: 18, fill: 'transparent' }));
    g.addEventListener('click', () => {
      info.innerHTML = '';
      if (!connu) { info.appendChild(el('b', null, 'Lieu inconnu')); info.appendChild(el('div', 'd', 'La brume garde ses secrets.')); return; }
      info.appendChild(el('b', null, l.nom + (ici ? ' (tu es ici)' : '')));
      const h = G.historiqueLieux[id] || [];
      if (h.length) h.slice(-8).forEach(x => info.appendChild(el('div', 'd', '• ' + x)));
      else info.appendChild(el('div', 'd', 'Rien de marquant ne s’y est encore produit.'));
    });
    svg.appendChild(g);
  }
  z.appendChild(svg); z.appendChild(info);
}

function decor(monde, grp) {
  const titre = t => '<text x="385" y="18" text-anchor="end" fill="#3c4256" font-size="10" font-family="Georgia">' + t + '</text>';
  if (monde === 'eveil') return '<rect width="400" height="300" fill="#080a10"/><path d="M20 60 Q90 20 170 40 T330 30 Q385 60 370 130 T380 250 Q300 290 200 270 T40 260 Q5 180 20 60Z" fill="#11141d" stroke="#2a2f40"/><path d="M40 120 L360 120 M200 30 L200 270 M60 200 L350 200" stroke="#1c2030" stroke-dasharray="3 5"/>' + titre('NQSC ET L’ACADÉMIE');
  if (monde === 'sud') return '<rect width="400" height="300" fill="#0b1018"/><path d="M0 60 Q120 40 220 70 T400 50 L400 300 L0 300Z" fill="#1a2333" stroke="#33425a"/><path d="M20 200 Q120 150 230 190 T390 170" stroke="#2b3a52" fill="none" stroke-dasharray="4 4"/>' + titre('ANTARCTIQUE — QUADRANT SUD');
  if (monde === 'reves') return '<rect width="400" height="300" fill="#05070a"/><path d="M0 230 Q60 200 110 215 T220 230 Q300 240 400 225 L400 300 L0 300Z" fill="#0b1418"/><path d="M90 60 Q160 30 260 55 Q330 80 360 150 Q340 200 260 200 Q170 210 120 180 Q60 140 90 60Z" fill="#141016" stroke="#2c2230"/><path d="M245 62 l-5 -42 l10 0 Z" fill="#4a1414"/>' + titre('ROYAUME DES RÊVES');
  const nom = (grp && ctx.donnees.cauchemars[grp]) || ctx.donnees.mondes[monde] || '';
  return '<rect width="400" height="300" fill="#07060a"/><circle cx="200" cy="150" r="140" fill="#100d14" stroke="#2a2030" stroke-dasharray="2 6"/>' + titre(nom.toUpperCase());
}

/* ---------- Journal ---------- */
function journal(z) {
  const G = ctx.G;
  const b1 = bloc(z, 'Chronologie');
  if (!G.journal.length) b1.appendChild(el('div', 'vide', 'Rien encore.'));
  else {
    const c = el('div', 'chrono');
    G.journal.slice().reverse().forEach(j => {
      const d = el('div');
      d.appendChild(el('small', null, (ACTES[j.acte] || '').split(' — ')[0]));
      d.appendChild(el('div', null, j.titre));
      if (j.resume) { const r = el('div', null, j.resume); r.style.color = 'var(--doux)'; d.appendChild(r); }
      c.appendChild(d);
    });
    b1.appendChild(c);
  }
  const b2 = bloc(z, 'Personnages rencontrés');
  const rels = Object.entries(G.relations);
  if (!rels.length) b2.appendChild(el('div', 'vide', 'Personne… pour l’instant.'));
  rels.sort((a, b) => b[1].score - a[1].score).forEach(([nom, r]) => {
    const c = el('div', 'carteInfo'), l = el('div', 'rel');
    l.appendChild(el('b', null, nom)); l.appendChild(el('span', 'statut st-' + r.statut, r.statut)); c.appendChild(l);
    if (r.note) c.appendChild(el('div', 'd', r.note));
    const j = el('div', 'jauge'), i = el('i'), v = r.score;
    i.style.left = (v >= 0 ? 50 : 50 + v / 2) + '%'; i.style.width = Math.abs(v) / 2 + '%'; i.style.background = v >= 0 ? 'var(--vert)' : 'var(--rouge)';
    j.appendChild(i); c.appendChild(j); b2.appendChild(c);
  });
  const b3 = bloc(z, 'Divergences avec le roman');
  if (!G.divergences.length) b3.appendChild(el('div', 'vide', 'Aucune. L’histoire suit encore son cours.'));
  G.divergences.forEach(d => b3.appendChild(el('div', 'carteInfo', d)));
}
