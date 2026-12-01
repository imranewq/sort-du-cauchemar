/* =====================================================================
   FAMILLES DES ASPECTS (1 ou 2 par Aspect) — voir FAMILLES dans
   src/moteur/constantes.js. Dans les combats et les scènes clés, un choix
   « si famille:ombre » n'apparaît qu'aux Aspects de cette famille.
   Tout nouvel Aspect doit avoir une entrée ici (le validateur le vérifie).
   ===================================================================== */
export default {
  // Prototype
  bastion: ['garde', 'force'], lame: ['force', 'mouvement'], veilleur: ['perception', 'mouvement'],
  tisseur: ['esprit', 'ombre'], echo: ['esprit', 'soin'], chasseur: ['ombre', 'element'],
  mangeur: ['force', 'mort'], coeur: ['soin', 'element'], serment: ['garde', 'parole'],
  marees: ['element', 'mouvement'], couronne: ['parole', 'esprit'], fil: ['perception'],
  givre: ['element', 'force'], misericorde: ['soin', 'mort'], anatomiste: ['perception', 'mort'],
  lanterne: ['soin', 'perception'], bourreau: ['force', 'mort'], explorateur: ['mouvement', 'perception'],
  araignee: ['ombre', 'esprit'], foyer: ['garde', 'soin'], cameleon: ['ombre'],
  tyran: ['esprit', 'parole'], voleur: ['ombre', 'perception'], racine: ['soin', 'garde'],
  etendard: ['parole', 'garde'], sentinelle: ['perception', 'garde'], heraut: ['parole', 'esprit'],
  masque: ['parole', 'perception'], duelliste: ['force', 'ombre'], chirurgien: ['soin', 'force'],
  collectionneur: ['esprit', 'mort'], bouclier: ['garde'], chevalier: ['force', 'garde'],
  conquerant: ['force', 'parole'], comete: ['mouvement', 'force'], lecteur: ['perception'],
  mue: ['garde', 'mouvement'], courtier: ['parole', 'esprit'], eminence: ['parole', 'ombre'],
  archiviste: ['perception', 'esprit'], messager: ['esprit', 'parole'], charognard: ['mort', 'perception'],
  epine: ['garde', 'force'], alchimiste: ['perception', 'element'], astronome: ['perception', 'element'],
  herboriste: ['soin', 'element'], interprete: ['parole', 'perception'], meute: ['force', 'garde'],
  juge: ['perception', 'force'], couronne_survie: ['garde', 'mort'], negociant: ['parole', 'mouvement'],
  ombre_fidele: ['ombre', 'garde'], espion: ['ombre', 'perception'], roc: ['garde'],
  fauve: ['force'], cartographe: ['perception', 'mouvement'],
  // Nouveaux
  tueur_geants: ['force'], chant_bravoure: ['parole', 'esprit'], voleur_couronnes: ['ombre', 'parole'],
  briseur_rites: ['force', 'perception'], sommet_chaine: ['force', 'esprit'], serment_victoire: ['force', 'parole'],
  heritier_tombes: ['mort', 'force'], harponneur: ['perception', 'force'], oeil_runes: ['perception'],
  cle_silence: ['ombre', 'garde'], fresque_vivante: ['perception', 'esprit'], marcheur_failles: ['mouvement', 'ombre'],
  prix_sang: ['mort', 'soin'], choeur_abandonnes: ['mort', 'esprit'], autel_vivant: ['mort', 'soin'],
  bouclier_chair: ['garde', 'ombre'], cendre_offerte: ['soin', 'element'], lame_dos: ['ombre', 'force'],
  visage_double: ['ombre', 'parole'], pacte_fourchu: ['parole', 'esprit'], serment_retourne: ['parole'],
  cordee: ['garde', 'soin'], sang_partage: ['soin', 'force'], capitaine_perdus: ['parole', 'garde'],
  banniere_humbles: ['parole', 'garde'], apprivoiseur: ['esprit', 'soin'], ame_close: ['garde', 'esprit'],
  oeil_cyclone: ['perception', 'garde'], colere_blanche: ['force', 'element'], veilleur_mourants: ['soin', 'mort'],
  mensonge_pieux: ['parole', 'ombre'], gardien_col: ['garde', 'element'], souffle_pale: ['element', 'esprit'],
  chaine_brisee: ['mouvement', 'ombre'], imitateur_abysses: ['esprit', 'ombre'], ancre_noire: ['garde', 'element'],
  vigie: ['perception'], fossoyeur: ['mort', 'garde'], peste_grise: ['element', 'mort'],
  cordon: ['garde'], sonneur_silence: ['esprit', 'ombre'], pas_vide: ['mouvement'],
  priere_inversee: ['esprit', 'mort'], gardien_sel: ['element', 'soin'], chanteur_galeries: ['parole', 'perception'],
  coeur_roche: ['force', 'element']
};
