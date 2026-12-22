/* =====================================================================
   POINT D'ENTRÉE
   ===================================================================== */
import './style.css';
import { $ } from './dom.js';
import { Param } from './parametres.js';
import { Son } from './audio/son.js';
import { Sauvegarde, CLE_AUTO } from './sauvegarde.js';
import { Modales, initModales, surChargement } from './ui/modales.js';
import { initPanneau, ouvrirPanneau, fermerPanneau } from './ui/panneau.js';
import { Intro, Titre, reprendre } from './ui/jeu.js';
import { ctx } from './contexte.js';

const auto = () => { const p = Sauvegarde.lire(CLE_AUTO); return p && Sauvegarde.etatDe(p); };

initModales();
initPanneau();
surChargement(reprendre);

// Écran titre
$('tNouvelle').onclick = () => { Son.init(); Son.clic(); Intro.demarrer(); };
$('tContinuer').onclick = () => { Son.init(); Son.clic(); const e = auto(); if (e) reprendre(e); };
$('tCharger').onclick = () => { Son.init(); Son.clic(); Modales.sauvegardes(false); };
$('tFins').onclick = () => { Son.init(); Son.clic(); Modales.fins(); };
$('tParam').onclick = () => { Son.init(); Son.clic(); Modales.parametres(); };
$('tCredits').onclick = () => { Son.init(); Son.clic(); Modales.credits(); };

// Barre du jeu
$('bPerso').onclick = () => { Son.clic(); ouvrirPanneau('perso'); };
$('bCarte').onclick = () => { Son.clic(); ouvrirPanneau('carte'); };
$('bJournal').onclick = () => { Son.clic(); ouvrirPanneau('journal'); };
$('bSauv').onclick = () => { Son.clic(); Modales.sauvegardes(true); };
$('bParam').onclick = () => { Son.clic(); Modales.parametres(); };
$('bMenu').onclick = () => { Son.clic(); Sauvegarde.auto(); fermerPanneau(); Titre.afficher(); };

// Écran de mort
$('mAuto').onclick = () => { Son.clic(); const e = auto(); if (e) reprendre(e); else Titre.afficher(); };
$('mCharger').onclick = () => { Son.clic(); Modales.sauvegardes(false); };
$('mMenu').onclick = () => { Son.clic(); Titre.afficher(); };

document.addEventListener('pointerdown', () => Son.init(), { once: true });
document.addEventListener('visibilitychange', () => Son.veille(document.hidden));   // silence en arrière-plan
if (Param.v.coteFerme || matchMedia('(max-width: 900px)').matches) $('corps').classList.add('sansCote');
Param.appliquer();
Titre.afficher();

// Accès pour le débogage et les tests
window.__sdc = ctx;
