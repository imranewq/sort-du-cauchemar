/* Rassemble toutes les données du jeu (Aspects, Défauts, lieux). */
import aspectsListe from './aspects/prototype.js';
import defautsListe, { DEFAUT_PAR_AFFINITE } from './defauts/prototype.js';
import { LIEUX, MONDES, CAUCHEMARS } from './lieux.js';

const parId = l => Object.fromEntries(l.map(x => [x.id, x]));

export const donnees = {
  aspects: parId(aspectsListe),
  defauts: parId(defautsListe),
  defautParAffinite: DEFAUT_PAR_AFFINITE,
  lieux: LIEUX,
  mondes: MONDES,
  cauchemars: CAUCHEMARS
};
export default donnees;
