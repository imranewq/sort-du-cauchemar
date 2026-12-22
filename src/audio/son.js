/* =====================================================================
   SON : tout est généré par Web Audio (aucun fichier nécessaire).
   - musique : un bourdon d'ambiance qui change selon le lieu
   - effets : choix, page, mort, Aspect, montée de rang, fin
   L'étape 5 ajoutera des musiques et sons libres de droits ; ces sons
   générés resteront la solution de secours.
   ===================================================================== */
let ac = null, maitre, busMusique, busEffets, o1, o2, filtre, bruitG, bruitF, enAttente = null;
let volMusique = 0.5, volEffets = 0.7;

function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  maitre = ac.createGain(); maitre.gain.value = 0.8; maitre.connect(ac.destination);
  busMusique = ac.createGain(); busMusique.gain.value = volMusique; busMusique.connect(maitre);
  busEffets = ac.createGain(); busEffets.gain.value = volEffets; busEffets.connect(maitre);
  const drone = ac.createGain(); drone.gain.value = 0; drone.connect(busMusique);
  filtre = ac.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 300; filtre.Q.value = 4; filtre.connect(drone);
  o1 = ac.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 41; o1.connect(filtre); o1.start();
  o2 = ac.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 41.6; o2.connect(filtre); o2.start();
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = 90; lfo.connect(lfoG).connect(filtre.frequency); lfo.start();
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  bruitF = ac.createBiquadFilter(); bruitF.type = 'bandpass'; bruitF.frequency.value = 500; bruitF.Q.value = 0.7;
  bruitG = ac.createGain(); bruitG.gain.value = 0; src.connect(bruitF).connect(bruitG).connect(busMusique); src.start();
  drone.gain.setTargetAtTime(0.11, ac.currentTime, 2);
  if (enAttente) ambiance(enAttente);
}

function ambiance(d) {
  enAttente = d; if (!ac || !d) return;
  const n = ac.currentTime;
  o1.frequency.setTargetAtTime(d.f, n, 1.5); o2.frequency.setTargetAtTime(d.f * 1.012, n, 1.5);
  filtre.frequency.setTargetAtTime(d.cut, n, 1.5);
  bruitG.gain.setTargetAtTime(d.bruit, n, 1.5); bruitF.frequency.setTargetAtTime(d.cut * 1.6, n, 1.5);
}

/* Petite note : fréquence de départ, d'arrivée, durée, type, volume, décalage */
function note(f1, f2, duree, type = 'sine', vol = 0.08, decalage = 0) {
  if (!ac) return;
  const n = ac.currentTime + decalage, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + duree);
  g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(vol, n + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, n + duree);
  o.connect(g).connect(busEffets); o.start(n); o.stop(n + duree + 0.05);
}

export const Son = {
  init,
  ambiance,
  veille(cache) { if (ac) { if (cache) ac.suspend(); else ac.resume(); } },
  volumes(m, e) { volMusique = m; volEffets = e; if (ac) { busMusique.gain.setTargetAtTime(m, ac.currentTime, 0.2); busEffets.gain.setTargetAtTime(e, ac.currentTime, 0.2); } },
  clic() { note(720, 320, 0.1, 'sine', 0.06); },
  page() { note(420, 520, 0.12, 'triangle', 0.04); },
  mort() { note(220, 55, 1.6, 'sawtooth', 0.09); note(110, 40, 2.2, 'sine', 0.12, 0.1); },
  aspect() { [523, 659, 784, 1046].forEach((f, i) => note(f, f, 1.2, 'sine', 0.06, i * 0.18)); },
  rang() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => note(f, f * 1.01, 1.4, 'triangle', 0.05, i * 0.12)); },
  fin() { [262, 330, 392, 523].forEach((f, i) => note(f, f, 2.4, 'sine', 0.06, i * 0.35)); }
};
