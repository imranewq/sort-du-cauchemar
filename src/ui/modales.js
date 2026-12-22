/* =====================================================================
   FENÊTRES : sauvegardes, paramètres, fins découvertes, crédits
   ===================================================================== */
import { $, el, toast } from '../dom.js';
import { ctx } from '../contexte.js';
import { Sauvegarde, Fins, CLE_AUTO, cleSlot } from '../sauvegarde.js';
import { Param } from '../parametres.js';
import { Son } from '../audio/son.js';
import { CREDITS } from '../../donnees/credits.js';

let quandCharger = () => {};
export function surChargement(fn) { quandCharger = fn; }

export const Modales = {
  ouvrir(fn) { const b = $('boite'); b.innerHTML = ''; fn(b); $('modale').classList.remove('cache'); const f = b.querySelector('button'); if (f) f.focus({ preventScroll: true }); },
  fermer() { $('modale').classList.add('cache'); },
  ligneBoutons(b, boutons) {
    const l = el('div', 'ligne');
    for (const [t, fn, cls] of boutons) { const x = el('button', 'btn petit' + (cls ? ' ' + cls : ''), t); x.onclick = () => { Son.clic(); fn(); }; l.appendChild(x); }
    b.appendChild(l);
  },

  sauvegardes(depuisJeu) {
    this.ouvrir(b => {
      b.appendChild(el('h3', null, 'Sauvegardes'));
      b.appendChild(el('p', 'note', 'Les sauvegardes restent dans ce navigateur, sur cet appareil. Pour changer d’appareil ou par sécurité, utilise « Exporter ».'));
      const peut = depuisJeu && !!ctx.G.identite.nom && !!ctx.G.scene;
      const ligne = (k, label, n) => {
        const p = Sauvegarde.lire(k);
        const d = el('div', 'slot'), g = el('div');
        g.appendChild(el('b', null, label + (p ? ' — ' + p.meta.nom : ' — vide')));
        if (p) g.appendChild(el('div', 'm', [p.meta.rang, p.meta.acte, p.meta.lieu, p.meta.date].join(' · ')));
        d.appendChild(g);
        const a = el('div', 'acts');
        if (n && peut) { const s = el('button', 'btn petit', 'Sauver'); s.onclick = () => { Sauvegarde.sauver(n); this.sauvegardes(depuisJeu); }; a.appendChild(s); }
        if (p) {
          const c = el('button', 'btn petit', 'Charger');
          c.onclick = () => { const e = Sauvegarde.etatDe(p); if (e) { this.fermer(); quandCharger(e); } else toast('Sauvegarde illisible.'); };
          a.appendChild(c);
          if (n) { const x = el('button', 'btn petit danger', '✕'); x.title = 'Supprimer'; x.setAttribute('aria-label', 'Supprimer l’emplacement ' + n); x.onclick = () => { if (confirm('Supprimer cette sauvegarde ?')) { Sauvegarde.supprimer(n); this.sauvegardes(depuisJeu); } }; a.appendChild(x); }
        }
        d.appendChild(a); b.appendChild(d);
      };
      ligne(CLE_AUTO, 'Automatique', 0);
      for (let n = 1; n <= 5; n++) ligne(cleSlot(n), 'Emplacement ' + n, n);
      const boutons = [];
      if (peut) boutons.push(['Exporter (.json)', () => Sauvegarde.exporter()]);
      boutons.push(['Importer (.json)', () => $('fichierImport').click()], ['Fermer', () => this.fermer()]);
      this.ligneBoutons(b, boutons);
    });
  },

  parametres() {
    this.ouvrir(b => {
      b.appendChild(el('h3', null, 'Paramètres'));
      const curseur = (label, cle, min, max, suffixe) => {
        const l = el('label', null, label + ' : ' + Param.v[cle] + suffixe);
        const r = el('input'); r.type = 'range'; r.min = min; r.max = max; r.value = Param.v[cle];
        r.setAttribute('aria-label', label);
        r.oninput = () => { Param.v[cle] = +r.value; l.textContent = label + ' : ' + r.value + suffixe; Param.sauver(); };
        b.append(l, r);
      };
      const liste = (label, cle, options) => {
        b.appendChild(el('label', null, label));
        const s = el('select'); s.setAttribute('aria-label', label);
        options.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; if (String(Param.v[cle]) === String(v)) o.selected = true; s.appendChild(o); });
        s.onchange = () => { Param.v[cle] = typeof Param.v[cle] === 'number' ? +s.value : s.value; Param.sauver(); };
        b.appendChild(s);
      };
      liste('Vitesse du texte', 'vitesse', [[0, 'Très lente'], [1, 'Lente'], [2, 'Normale'], [3, 'Rapide'], [4, 'Instantanée']]);
      curseur('Taille du texte', 'taille', 14, 28, ' px');
      curseur('Volume de la musique', 'musique', 0, 100, ' %');
      curseur('Volume des effets', 'effets', 0, 100, ' %');
      liste('Thème', 'theme', [['nuit', 'Nuit'], ['contraste', 'Contraste élevé'], ['parchemin', 'Parchemin (clair)']]);
      this.ligneBoutons(b, [['Fermer', () => this.fermer()]]);
    });
  },

  fins() {
    const l = Fins.liste();
    this.ouvrir(b => {
      b.appendChild(el('h3', null, 'Fins découvertes : ' + l.filter(id => ctx.fins.some(f => f[0] === id)).length + ' / ' + ctx.fins.length));
      const z = el('div', 'fins');
      ctx.fins.forEach(([id, nom]) => z.appendChild(el('div', l.includes(id) ? 'ok' : '', l.includes(id) ? '✦ ' + nom : '??? — fin non découverte')));
      b.appendChild(z);
      b.appendChild(el('p', 'note', 'Les morts ne comptent pas comme des fins. Il y en a beaucoup.'));
      this.ligneBoutons(b, [['Fermer', () => this.fermer()]]);
    });
  },

  credits() {
    this.ouvrir(b => {
      b.appendChild(el('h3', null, 'Crédits'));
      const ul = el('ul', 'credits');
      CREDITS.jeu.forEach(t => ul.appendChild(el('li', null, t)));
      b.appendChild(ul);
      if (CREDITS.assets.length) {
        b.appendChild(el('h4', null, 'Images, musiques et sons'));
        const ul2 = el('ul', 'credits');
        CREDITS.assets.forEach(a => {
          const li = el('li');
          li.appendChild(document.createTextNode('« ' + a.titre + ' » — ' + a.auteur + ' — ' + a.licence + ' — '));
          const lien = el('a', null, a.lien); lien.href = a.lien; lien.target = '_blank'; lien.rel = 'noopener'; lien.style.color = 'var(--sort)';
          li.appendChild(lien); ul2.appendChild(li);
        });
        b.appendChild(ul2);
      }
      this.ligneBoutons(b, [['Fermer', () => this.fermer()]]);
    });
  }
};

export function initModales() {
  $('modale').addEventListener('click', e => { if (e.target.id === 'modale') Modales.fermer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modale').classList.contains('cache')) Modales.fermer(); });
  $('fichierImport').onchange = e => {
    const f = e.target.files[0];
    if (f) Sauvegarde.importer(f, etat => { Modales.fermer(); return quandCharger(etat); });
    e.target.value = '';
  };
}
