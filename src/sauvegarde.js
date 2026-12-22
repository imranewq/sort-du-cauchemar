/* =====================================================================
   SAUVEGARDES : automatique + 5 emplacements (localStorage), export et
   import en fichier .json, et fins découvertes gardées entre les parties.
   Les fichiers exportés par le prototype (format « ss2 ») sont acceptés.
   ===================================================================== */
import { Stock, toast } from './dom.js';
import { ctx } from './contexte.js';
import { normaliserEtat } from './moteur/etat.js';
import { ACTES, RANGS } from './moteur/constantes.js';
import { remplacer } from './moteur/texte.js';

export const CLE_AUTO = 'sdc_auto';
export const cleSlot = n => 'sdc_slot_' + n;
const CLE_FINS = 'sdc_fins';

export const Sauvegarde = {
  meta() {
    const G = ctx.G, l = ctx.donnees.lieux[G.lieu];
    return { nom: G.identite.nom || 'Sans nom', rang: remplacer((RANGS.find(r => r.id === G.rang) || RANGS[0]).nom, G, ctx.donnees), acte: ACTES[G.acte] || '', lieu: l ? l.nom : '—', date: new Date().toLocaleString('fr-FR') };
  },
  paquet() { return { jeu: 'sort-du-cauchemar', version: 3, meta: this.meta(), etat: ctx.G }; },
  lire(k) { const p = Stock.json(k); return p && p.etat ? p : null; },
  auto() { if (ctx.G.identite.nom && ctx.G.scene) Stock.ecrire(CLE_AUTO, JSON.stringify(this.paquet())); },
  sauver(n) {
    if (Stock.ecrire(cleSlot(n), JSON.stringify(this.paquet()))) toast('Partie sauvegardée (emplacement ' + n + ').');
    else toast('Échec de la sauvegarde. Utilise « Exporter » pour garder ta partie.');
  },
  supprimer(n) { Stock.suppr(cleSlot(n)); },
  /* Renvoie l'état normalisé, ou null */
  etatDe(p) { return p && p.etat && p.etat.identite ? normaliserEtat(p.etat) : null; },
  exporter() {
    const data = JSON.stringify(this.paquet(), null, 2);
    const nomF = 'sort-cauchemar-' + (ctx.G.identite.nom || 'partie').replace(/[^\p{L}\p{N}_-]/gu, '') + '.json';
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      a.download = nomF; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast('Fichier exporté.');
    } catch (e) { toast('Export impossible dans ce navigateur.'); }
  },
  importer(fichier, quandPret) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(r.result);
        const etat = this.etatDe(p);
        if (!etat) throw new Error('format');
        if (quandPret(etat) !== false) toast('Sauvegarde importée.');
      } catch (e) { toast('Fichier invalide.'); }
    };
    r.readAsText(fichier);
  }
};

export const Fins = {
  liste() { const p = Stock.json(CLE_FINS); return (p && Array.isArray(p.fins)) ? p.fins : []; },
  enregistrer(id) { const l = this.liste(); if (!l.includes(id)) { l.push(id); Stock.ecrire(CLE_FINS, JSON.stringify({ fins: l })); } }
};
