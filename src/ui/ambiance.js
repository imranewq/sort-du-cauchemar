/* =====================================================================
   AMBIANCES ANIMÉES (canvas) : pluie, neige, cendres, brume, sable…
   Chaque type de lieu a ses couleurs, ses particules, son décor et son
   bourdon sonore. L'étape 5 ajoutera une image de fond par type de lieu ;
   ces ambiances générées resteront la solution de secours.
   ===================================================================== */
import { Son } from '../audio/son.js';

export const AMB = {
  neant:      { h: '#030305', b: '#0b0b14', part: 'poussiere', n: 50, drone: { f: 41, cut: 220, bruit: 0.01 } },
  mort:       { h: '#080101', b: '#1c0505', part: 'cendres', n: 70, drone: { f: 33, cut: 160, bruit: 0.02 } },
  peripherie: { h: '#050607', b: '#17160f', part: 'pluie', n: 160, ville: true, drone: { f: 49, cut: 380, bruit: 0.05 } },
  ville_nuit: { h: '#04050c', b: '#1a1030', part: 'pluie', n: 90, ville: true, neon: true, drone: { f: 55, cut: 520, bruit: 0.03 } },
  interieur:  { h: '#070605', b: '#1a130d', part: 'poussiere', n: 60, drone: { f: 46, cut: 260, bruit: 0.012 } },
  neige:      { h: '#0a1220', b: '#36425a', part: 'neige', n: 170, montagnes: true, drone: { f: 52, cut: 700, bruit: 0.06 } },
  mer_noire:  { h: '#010304', b: '#08141a', part: 'brume', n: 26, vagues: true, drone: { f: 38, cut: 300, bruit: 0.07 } },
  desert:     { h: '#0d0805', b: '#3a2410', part: 'sable', n: 120, lune: true, drone: { f: 58, cut: 600, bruit: 0.05 } },
  cendres:    { h: '#0a0504', b: '#2a1008', part: 'cendres', n: 140, ruines: true, drone: { f: 44, cut: 340, bruit: 0.04 } },
  ruines:     { h: '#06060a', b: '#1c1a22', part: 'cendres', n: 60, ruines: true, drone: { f: 43, cut: 300, bruit: 0.03 } },
  temple:     { h: '#05040a', b: '#1b1630', part: 'poussiere', n: 70, lune: true, drone: { f: 62, cut: 420, bruit: 0.015 } },
  brume:      { h: '#040506', b: '#13171b', part: 'brume', n: 30, drone: { f: 40, cut: 260, bruit: 0.04 } },
  academie:   { h: '#050913', b: '#1d2a40', part: 'neige', n: 60, ville: true, drone: { f: 50, cut: 450, bruit: 0.03 } },
  pluie:      { h: '#04060a', b: '#151b22', part: 'pluie', n: 210, ruines: true, drone: { f: 45, cut: 300, bruit: 0.06 } },
  ossuaire:   { h: '#020304', b: '#0b1012', part: 'brume', n: 34, drone: { f: 34, cut: 190, bruit: 0.025 } },
  falaise:    { h: '#06080c', b: '#232a33', part: 'brume', n: 44, montagnes: true, drone: { f: 62, cut: 520, bruit: 0.05 } },
  mine:       { h: '#030302', b: '#15130f', part: 'poussiere', n: 95, drone: { f: 37, cut: 170, bruit: 0.045 } },
  ciel:       { h: '#0b1626', b: '#4a6178', part: 'brume', n: 36, drone: { f: 66, cut: 900, bruit: 0.075 } },
  bois:       { h: '#030504', b: '#141a14', part: 'brume', n: 46, drone: { f: 36, cut: 210, bruit: 0.03 } },
  lac_sel:    { h: '#020405', b: '#0c1418', part: 'brume', n: 24, vagues: true, drone: { f: 31, cut: 150, bruit: 0.05 } }
};

const cv = document.getElementById('fond');
const ctx2d = cv.getContext('2d');
let W = 0, H = 0, nom = null, def = AMB.neant, t = 0, batiments = [], monts = [];
const cour = { h: [3, 3, 5], b: [11, 11, 20] }, P = [];
const fondu = { ville: 0, vagues: 0, montagnes: 0, lune: 0, ruines: 0, neon: 0 };
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb = hx => [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = c => 'rgb(' + c.map(Math.round).join(',') + ')';

function redimensionner() {
  const d = Math.min(2, window.devicePixelRatio || 1);
  const largeurAvant = W;
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx2d.setTransform(d, 0, 0, d, 0, 0);
  // Sur téléphone, la barre d'adresse change la hauteur à chaque défilement :
  // le décor n'est refait que si la largeur change.
  if (W === largeurAvant) return;
  batiments = []; let x = 0;
  while (x < W) { const w = 30 + Math.random() * 70, h = 60 + Math.random() * H * 0.35; batiments.push({ x, w, h, fen: Array.from({ length: 14 }, () => [Math.random(), Math.random(), Math.random() < 0.3]) }); x += w + 4; }
  monts = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8) * W, h: H * (0.2 + Math.random() * 0.3) }));
}
addEventListener('resize', redimensionner); redimensionner();

function nouvelle(type, debut) {
  const p = { type, x: Math.random() * W, y: debut ? Math.random() * H : -10, a: 0 };
  if (type === 'pluie') { p.vy = 9 + Math.random() * 6; p.vx = -1.5; p.l = 10 + Math.random() * 12; }
  else if (type === 'neige') { p.vy = 0.5 + Math.random() * 1.2; p.vx = Math.random() - 0.5; p.r = 1 + Math.random() * 2.2; }
  else if (type === 'cendres') { p.y = debut ? Math.random() * H : H + 10; p.vy = -(0.3 + Math.random() * 0.8); p.vx = (Math.random() - 0.5) * 0.6; p.r = 1 + Math.random() * 2; p.braise = Math.random() < 0.3; }
  else if (type === 'brume') { p.x = debut ? Math.random() * W : -300; p.y = H * (0.35 + Math.random() * 0.6); p.vx = 0.15 + Math.random() * 0.35; p.vy = 0; p.r = 120 + Math.random() * 220; }
  else if (type === 'sable') { p.x = debut ? Math.random() * W : -20; p.y = Math.random() * H; p.vx = 3 + Math.random() * 4; p.vy = 0.3; p.l = 6 + Math.random() * 14; }
  else { p.vy = (Math.random() - 0.5) * 0.15; p.vx = (Math.random() - 0.5) * 0.2; p.r = 0.6 + Math.random() * 1.4; p.y = Math.random() * H; }
  return p;
}

export function changerAmbiance(n) {
  if (!AMB[n]) n = 'neant';
  if (n === nom) return;
  nom = n; def = AMB[n]; Son.ambiance(def.drone);
}

let derniereImage = 0;
function dessiner(maintenant) {
  requestAnimationFrame(dessiner);
  // 60 images par seconde au plus, pour garder la même vitesse sur les écrans rapides (90, 120 Hz…).
  if (maintenant - derniereImage < 12.7) return;
  derniereImage = maintenant;
  t += 1;
  cour.h = mix(cour.h, rgb(def.h), 0.02); cour.b = mix(cour.b, rgb(def.b), 0.02);
  for (const k in fondu) fondu[k] += ((def[k] ? 1 : 0) - fondu[k]) * 0.02;
  const g = ctx2d.createLinearGradient(0, 0, 0, H); g.addColorStop(0, css(cour.h)); g.addColorStop(1, css(cour.b));
  ctx2d.globalAlpha = 1; ctx2d.fillStyle = g; ctx2d.fillRect(0, 0, W, H);
  if (fondu.lune > 0.01) { ctx2d.globalAlpha = fondu.lune * 0.8; const lg = ctx2d.createRadialGradient(W * 0.78, H * 0.2, 5, W * 0.78, H * 0.2, 90); lg.addColorStop(0, '#d8d4f0'); lg.addColorStop(0.3, 'rgba(180,170,230,.35)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx2d.fillStyle = lg; ctx2d.fillRect(0, 0, W, H); }
  if (fondu.montagnes > 0.01) {
    ctx2d.globalAlpha = fondu.montagnes; ctx2d.fillStyle = '#1a2232';
    ctx2d.beginPath(); ctx2d.moveTo(0, H); monts.forEach(m => ctx2d.lineTo(m.x, H - m.h)); ctx2d.lineTo(W, H); ctx2d.fill();
  }
  if (fondu.ville > 0.01 || fondu.ruines > 0.01) {
    const ruine = fondu.ruines > fondu.ville;
    ctx2d.globalAlpha = Math.max(fondu.ville, fondu.ruines) * 0.95;
    for (const b of batiments) {
      const h = ruine ? b.h * 0.6 : b.h;
      ctx2d.fillStyle = ruine ? '#120806' : '#07080e';
      ctx2d.beginPath(); ctx2d.moveTo(b.x, H); ctx2d.lineTo(b.x, H - h);
      if (ruine) { ctx2d.lineTo(b.x + b.w * 0.3, H - h + 18); ctx2d.lineTo(b.x + b.w * 0.6, H - h - 10); }
      ctx2d.lineTo(b.x + b.w, H - h + (ruine ? 25 : 0)); ctx2d.lineTo(b.x + b.w, H); ctx2d.fill();
      if (!ruine) for (const f of b.fen) if (f[2]) { ctx2d.fillStyle = fondu.neon > 0.5 && f[0] > 0.7 ? 'rgba(255,80,200,.5)' : 'rgba(255,200,120,.35)'; ctx2d.fillRect(b.x + 4 + f[0] * (b.w - 10), H - h + 8 + f[1] * (h - 20), 3, 4); }
    }
  }
  if (fondu.vagues > 0.01) {
    ctx2d.globalAlpha = fondu.vagues;
    for (let k = 0; k < 4; k++) {
      ctx2d.fillStyle = ['#03080b', '#050d12', '#071218', '#0a171e'][k];
      ctx2d.beginPath(); ctx2d.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) ctx2d.lineTo(x, H * (0.62 + k * 0.09) + Math.sin(x * 0.01 + t * 0.01 * (k + 1)) * (8 + k * 3));
      ctx2d.lineTo(W, H); ctx2d.fill();
    }
  }
  let nb = 0; for (const p of P) if (p.type === def.part) nb++;
  const max = reduit ? Math.floor(def.n / 3) : def.n;
  for (let k = 0; k < 4 && nb < max; k++, nb++) P.push(nouvelle(def.part, P.length < 5));
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.a = p.type === def.part ? Math.min(1, p.a + 0.02) : p.a - 0.015;
    p.x += p.vx; p.y += p.vy;
    if (p.type === 'neige') p.x += Math.sin(t * 0.02 + p.y * 0.01) * 0.3;
    const hors = p.y > H + 20 || p.y < -40 || p.x > W + 320 || p.x < -340;
    if (p.a <= 0) { P.splice(i, 1); continue; }
    if (hors) { if (p.type === def.part) Object.assign(p, nouvelle(def.part, false), { a: p.a }); else P.splice(i, 1); continue; }
    ctx2d.globalAlpha = p.a;
    if (p.type === 'pluie') { ctx2d.strokeStyle = 'rgba(160,180,210,.35)'; ctx2d.lineWidth = 1; ctx2d.beginPath(); ctx2d.moveTo(p.x, p.y); ctx2d.lineTo(p.x + p.vx * 2, p.y - p.l); ctx2d.stroke(); }
    else if (p.type === 'neige') { ctx2d.fillStyle = 'rgba(235,240,250,.8)'; ctx2d.beginPath(); ctx2d.arc(p.x, p.y, p.r, 0, 6.3); ctx2d.fill(); }
    else if (p.type === 'cendres') { ctx2d.fillStyle = p.braise ? `rgba(255,${120 + Math.sin(t * 0.1 + p.x) * 60},40,.8)` : 'rgba(150,140,130,.5)'; ctx2d.fillRect(p.x, p.y, p.r, p.r); }
    else if (p.type === 'brume') { const bg = ctx2d.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); bg.addColorStop(0, 'rgba(140,150,160,.07)'); bg.addColorStop(1, 'rgba(140,150,160,0)'); ctx2d.fillStyle = bg; ctx2d.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    else if (p.type === 'sable') { ctx2d.strokeStyle = 'rgba(220,180,120,.25)'; ctx2d.beginPath(); ctx2d.moveTo(p.x, p.y); ctx2d.lineTo(p.x - p.l, p.y); ctx2d.stroke(); }
    else { ctx2d.fillStyle = 'rgba(200,195,180,.35)'; ctx2d.beginPath(); ctx2d.arc(p.x, p.y, p.r, 0, 6.3); ctx2d.fill(); if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0; }
  }
  ctx2d.globalAlpha = 1;
  const v = ctx2d.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.65)'); ctx2d.fillStyle = v; ctx2d.fillRect(0, 0, W, H);
}
requestAnimationFrame(dessiner);
