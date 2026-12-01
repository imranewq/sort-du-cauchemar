/* Contexte partagé par l'interface : état courant, moteur, données. */
import { analyser } from './moteur/analyseur.js';
import { creerMoteur } from './moteur/moteur.js';
import { nouvelEtat } from './moteur/etat.js';
import { donnees } from '../donnees/index.js';

// Tous les fichiers .txt de histoire/ sont inclus dans le jeu au moment de la construction.
const fichiers = import.meta.glob('../histoire/**/*.txt', { query: '?raw', import: 'default', eager: true });
const histoire = analyser(Object.entries(fichiers).sort(([a], [b]) => a.localeCompare(b)).map(([nom, texte]) => ({ nom, texte })));
if (histoire.erreurs.length) console.error('Erreurs dans l’histoire :', histoire.erreurs);

export const ctx = {
  G: nouvelEtat(),
  donnees,
  histoire,
  moteur: creerMoteur(histoire, donnees),
  /* Fins (scènes « @special fin ») : [id, titre] */
  fins: Object.values(histoire.scenes).filter(s => s.special === 'fin').map(s => [s.id, s.specialArg.replace(/\{([^}|]*)\|[^}]*\}/g, '$1')])
};
