/* Rassemble toutes les données du jeu (Aspects, Défauts, lieux). */
import aspectsPrototype from './aspects/prototype.js';
import aspectsNouveaux from './aspects/nouveaux.js';
import defautsPrototype from './defauts/prototype.js';
import defautsNouveaux from './defauts/nouveaux.js';
import { LIEUX, MONDES, CAUCHEMARS } from './lieux.js';

const parId = l => Object.fromEntries(l.map(x => [x.id, x]));

export const donnees = {
  aspects: parId([...aspectsPrototype, ...aspectsNouveaux]),
  defauts: parId([...defautsPrototype, ...defautsNouveaux]),
  lieux: LIEUX,
  mondes: MONDES,
  cauchemars: CAUCHEMARS
};
export default donnees;
