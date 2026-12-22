/* =====================================================================
   RÈGLES AUTOMATIQUES DES DÉFAUTS
   L'auteur marque un choix avec un compteur conventionnel ; le moteur
   applique alors le Défaut du personnage, dans toute l'histoire :
     compte mensonge+1   le choix est un mensonge
     compte meurtre+1    le choix tue un être humain
     compte epargne+1    le choix épargne un ennemi vaincu
     compte affront+1    le choix affronte de face plus fort que soi
     compte recul+1      le choix recule devant un défi ou un plus fort
     compte cruaute+1    le choix fait souffrir quelqu'un
     compte commande+1   le choix prend la tête d'un groupe
   « bloque » : le choix est affiché grisé avec la raison.
   « cout »   : le choix reste possible, mais inflige une blessure et
                une alerte en tête de la scène suivante.
   ===================================================================== */
import { compilerEffet } from './effets.js';

export const REGLES_DEFAUT = [
  { entrave: 'bluff', compteur: 'mensonge', type: 'bloque',
    raison: "{defaut} : ton visage trahirait ce mensonge avant la fin de ta phrase." },
  { entrave: 'mensonge', compteur: 'mensonge', type: 'cout',
    alerte: '{defaut} : le mensonge te brûle la gorge.',
    blessure: ['gorge_brulee', 'Gorge brûlée', "Ta voix est rauque, chaque mot fait mal. Le mensonge a laissé sa marque."] },
  { entrave: 'tuer', compteur: 'meurtre', type: 'cout',
    alerte: '{defaut} : une plaie fantôme s’ouvre sur ton propre corps.',
    blessure: ['plaie_fantome', 'Plaie fantôme', "Une blessure qui n'existe pas saigne à l'endroit où tu as frappé l'autre."] },
  { entrave: 'epargner', compteur: 'epargne', type: 'bloque',
    raison: "{defaut} : ta main refuse de s'arrêter tant que quelque chose bouge." },
  { entrave: 'peur', compteur: 'affront', type: 'bloque',
    raison: "{defaut} : tes jambes refusent d'avancer vers plus fort que toi." },
  { entrave: 'defi', compteur: 'recul', type: 'bloque',
    raison: "{defaut} : ton corps refuse de reculer devant ce défi." },
  { entrave: 'frapper', compteur: 'cruaute', type: 'cout',
    alerte: '{defaut} : tu ressens dans ta propre chair la douleur que tu infliges.',
    blessure: ['douleur_echo', "Douleur en écho", "La souffrance que tu as causée résonne encore dans tes nerfs."] },
  { entrave: 'commander', compteur: 'commande', type: 'cout',
    alerte: '{defaut} : en prenant la tête du groupe, tu sens tes Capacités faiblir.' }
];

/* Compteurs incrémentés par un choix : toujours, ou seulement si son test réussit */
const nomsCompteurs = l => l.map(compilerEffet).filter(f => f.type === 'compte' && f.delta > 0).map(f => f.nom);
function compteursDe(c, reussi) {
  if (!c._compteurs) c._compteurs = { echec: new Set(nomsCompteurs(c.effets)), reussite: new Set(nomsCompteurs(c.effets.concat(c.effetsOk))) };
  return reussi ? c._compteurs.reussite : c._compteurs.echec;
}

/* Règles qui s'appliquent à ce choix pour ce Défaut. Après un test raté
   (reussi = false), un compteur écrit après le test ne coûte rien. */
export function reglesPour(c, defaut, reussi = true) {
  if (!defaut || !defaut.entraves) return [];
  const cp = compteursDe(c, reussi);
  return REGLES_DEFAUT.filter(r => defaut.entraves.includes(r.entrave) && cp.has(r.compteur));
}
