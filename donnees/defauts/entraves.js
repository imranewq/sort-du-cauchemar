/* =====================================================================
   ENTRAVES DES DÉFAUTS — voir ENTRAVES dans src/moteur/constantes.js.
   Un choix « bloque dtag:peur :: raison » est grisé pour tous les Défauts
   qui portent l'entrave « peur ». Tout nouveau Défaut doit avoir une
   entrée ici (le validateur le vérifie).
   ===================================================================== */
export default {
  lievre: ['peur'], verre: ['mensonge', 'discretion'], froide: ['soin'], sang: ['tuer'],
  ombre: ['commander'], rompu: ['souvenirs'], oeilleres: ['runes'], gouffre: ['danger'],
  langue: ['mensonge'], dette: ['sommeil'], vide: ['voix'], appetit: ['faim'],
  aimant: ['discretion', 'danger'], soif_rang: ['defi'], appel_portes: ['portes'], carnage: ['epargner'],
  ombre_bavarde: ['secret', 'discretion'], coeur_poreux: ['frapper'], allegeance: ['loyaute'], fuite: ['fuite', 'peur'],
  parjure: ['confiance'], faim_rouge: ['faim', 'epargner'], porte_malheur: ['malheur'], sceau: ['secret'],
  odeur_proie: ['discretion'], yeux_ouverts: ['sommeil'], oubli: ['memoire'], aura: ['humains'],
  moitie: ['seul'], morsure_froid: ['froid'], eau_noire: ['eau', 'peur']
};
