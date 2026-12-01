/* Rassemble toutes les données du jeu (Aspects, Défauts, lieux). */
import aspectsPrototype from './aspects/prototype.js';
import aspectsNouveaux from './aspects/nouveaux.js';
import defautsPrototype from './defauts/prototype.js';
import defautsNouveaux from './defauts/nouveaux.js';
import familles from './aspects/familles.js';
import entraves from './defauts/entraves.js';
import { LIEUX, MONDES, CAUCHEMARS } from './lieux.js';

const parId = l => Object.fromEntries(l.map(x => [x.id, x]));
/* Familles (Aspects) et entraves (Défauts) sont rangées à part, puis ajoutées ici. */
[...aspectsPrototype, ...aspectsNouveaux].forEach(a => { a.familles = familles[a.id] || []; });
[...defautsPrototype, ...defautsNouveaux].forEach(d => { d.entraves = entraves[d.id] || []; });

export const donnees = {
  aspects: parId([...aspectsPrototype, ...aspectsNouveaux]),
  defauts: parId([...defautsPrototype, ...defautsNouveaux]),
  lieux: LIEUX,
  mondes: MONDES,
  cauchemars: CAUCHEMARS
};
export default donnees;
