/* Constantes partagées par le moteur, l'interface et les outils.
   Les noms de RANGS et de TITRES contiennent des accords {m|f} : les afficher avec remplacer(). */

export const RANGS = [
  { id: 'dormeur', nom: 'Dormeu{r|se}', aspect: 'Dormant' },
  { id: 'eveille', nom: 'Éveillé{|e}', aspect: 'Éveillé' },
  { id: 'maitre', nom: 'Maître{|sse} (Ascendant{|e})', aspect: 'Ascendant' },
  { id: 'saint', nom: 'Saint{|e} (Transcendant{|e})', aspect: 'Transcendant' },
  { id: 'supreme', nom: 'Suprême', aspect: 'Suprême' },
  { id: 'sacre', nom: 'Sacré{|e}', aspect: 'Sacré' },
  { id: 'divin', nom: 'Divin{|e}', aspect: 'Divin' }
];
export const ID_RANGS = RANGS.map(r => r.id);

export const AFFINITES = ['courage', 'ruse', 'compassion', 'cruaute', 'ambition', 'loyaute', 'curiosite', 'survie'];
export const STATUTS = ['allié', 'rival', 'ennemi', 'mort', 'inconnu'];
export const TONS = ['prudent', 'audacieux', 'rusé', 'compatissant', 'cruel'];
export const ORIGINES = { peripherie: 'Les Périphéries', ville: 'Quartiers centraux', orphelinat: "Orphelinat d'État", vassal: "Famille vassale d'un Clan" };
export const GENRES = { homme: 'Homme', femme: 'Femme', 'non-binaire': 'Non-binaire' };
export const NATURES = { ordinaire: 'Aspect ordinaire', rare: 'Aspect rare', divin: 'Aspect divin' };

export const ACTES = {
  prologue: 'Prologue — La vie d’avant',
  acte1: 'Acte I — Le Premier Cauchemar',
  acte2: "Acte II — L'Académie de l'Éveil",
  acte3: 'Acte III — Le Royaume des Rêves',
  acte4: 'Acte IV — Le monde éveillé',
  acte5: 'Acte V — Le Deuxième Cauchemar',
  acte6: 'Acte VI — La guerre des Domaines',
  acte7: 'Acte VII — Le Quatrième Cauchemar',
  acte8: 'Acte VIII — Au-delà du Sort',
  epilogue: 'Épilogue'
};
export const ROMAINS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
export const TITRES_ACTES = { 1: 'LE PREMIER CAUCHEMAR', 2: "L'ACADÉMIE DE L'ÉVEIL", 3: 'LE ROYAUME DES RÊVES', 4: 'LE MONDE ÉVEILLÉ', 5: 'LE DEUXIÈME CAUCHEMAR', 6: 'LA GUERRE DES DOMAINES', 7: 'LE QUATRIÈME CAUCHEMAR', 8: 'AU-DELÀ DU SORT' };

/* Vrai Nom accordé par le Sort, selon l'affinité dominante */
export const VRAIS_NOMS = { courage: 'Flamme sous la Neige', ruse: 'Sourire du Renard', compassion: 'Main dans la Nuit', cruaute: 'Lame sans Pitié', ambition: 'Couronne de Cendres', loyaute: 'Serment Tenu', curiosite: 'Œil des Abîmes', survie: 'Cœur qui Refuse' };
/* Titre affiché sur les écrans de bilan */
export const TITRES = { courage: '{Celui|Celle|La personne} qui ne recule pas', ruse: 'Le Renard des Cauchemars', compassion: 'La Main Tendue', cruaute: '{Le Sans-Pitié|La Sans-Pitié|Sans-Pitié}', ambition: "L'Affamé{|e} de Couronnes", loyaute: 'Le Serment Vivant', curiosite: '{Celui|Celle|La personne} qui Ouvre les Portes', survie: '{Le Survivant|La Survivante|Survivant·e}' };

/* Capacité commune au rang Divin */
export const CAPA_DIVINE = ['Au-delà du Nom', "Il n'y a plus de Sort pour nommer ce que tu es. Tu marches dans un monde libre, avec une puissance qui n'a plus de limite que ta propre volonté."];

/* Familles d'Aspects : ce que l'Aspect permet de faire dans un choix (condition famille:x) */
export const FAMILLES = {
  force: 'frapper, briser, abattre',
  garde: 'protéger, encaisser, tenir',
  ombre: 'se cacher, tromper, frapper sans être vu',
  esprit: 'peser sur les esprits : peur, voix, illusions',
  soin: 'soigner, réchauffer, partager ses forces',
  mouvement: 'vitesse, passages, sauts, fuite',
  perception: 'voir, lire, sentir, deviner',
  parole: 'convaincre, commander, négocier',
  element: 'froid, eau, brume, sel, maladie…',
  mort: 'les morts, le sang, les sacrifices'
};

/* Entraves des Défauts : ce que le Défaut empêche ou rend coûteux (condition dtag:x) */
export const ENTRAVES = {
  peur: 'paralysie face à plus fort que soi',
  fuite: 'le corps fuit tout seul quand il est blessé',
  mensonge: 'mentir brûle la gorge',
  bluff: 'impossible de mentir sans être vu',
  discretion: 'impossible de passer inaperçu',
  soin: 'les soins des autres marchent mal',
  tuer: 'tuer un humain blesse',
  epargner: 'impossible de s’arrêter, d’épargner',
  frapper: 'chaque coup porté fait mal aussi',
  commander: 'mener un groupe affaiblit',
  seul: 'seul, on faiblit',
  souvenirs: 'les Souvenirs donnés se brisent',
  runes: 'les runes du Sort restent illisibles',
  defi: 'impossible de refuser un défi',
  danger: 'le danger attire',
  sommeil: 'le sommeil ne repose pas',
  voix: 'la voix porte mal',
  faim: 'la faim commande',
  froid: 'le froid ralentit',
  eau: 'l’eau profonde paralyse',
  portes: 'les Portes appellent',
  confiance: 'on se méfie de toi',
  secret: 'les secrets ne se gardent ou ne se disent pas',
  memoire: 'les visages s’effacent',
  humains: 'les gens ordinaires ont peur de toi',
  loyaute: 'la mort d’un allié éteint les Capacités',
  malheur: 'ceux qui restent près de toi meurent'
};

/* Valeurs de @special */
export const SPECIAUX = ['mort', 'aspect', 'fin', 'jalon', 'fin_acte'];

/* Jetons de texte reconnus entre accolades (hors accords {m|f|nb}) */
export const JETONS = ['nom', 'vrainom', 'aspect', 'aspect_desc', 'nature', 'capa', 'capa_desc', 'defaut', 'defaut_desc'];

/* Scènes de départ selon l'origine */
export const DEPARTS = { peripherie: 'p_debut_peripherie', ville: 'p_debut_ville', orphelinat: 'p_debut_orphelinat', vassal: 'p_debut_vassal' };
