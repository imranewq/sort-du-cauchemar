/* Constantes partagées par le moteur, l'interface et les outils. */

export const RANGS = [
  { id: 'dormeur', nom: 'Dormeur', aspect: 'Dormant' },
  { id: 'eveille', nom: 'Éveillé', aspect: 'Éveillé' },
  { id: 'maitre', nom: 'Maître (Ascendant)', aspect: 'Ascendant' },
  { id: 'saint', nom: 'Saint (Transcendant)', aspect: 'Transcendant' },
  { id: 'supreme', nom: 'Suprême', aspect: 'Suprême' },
  { id: 'sacre', nom: 'Sacré', aspect: 'Sacré' },
  { id: 'divin', nom: 'Divin', aspect: 'Divin' }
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
export const TITRES = { courage: 'Celui qui ne recule pas', ruse: 'Le Renard des Cauchemars', compassion: 'La Main Tendue', cruaute: 'Le Sans-Pitié', ambition: "L'Affamé de Couronnes", loyaute: 'Le Serment Vivant', curiosite: 'Celui qui Ouvre les Portes', survie: 'Le Survivant' };

/* Capacité commune au rang Divin */
export const CAPA_DIVINE = ['Au-delà du Nom', "Il n'y a plus de Sort pour nommer ce que tu es. Tu marches dans un monde libre, avec une puissance qui n'a plus de limite que ta propre volonté."];

/* Valeurs de @special */
export const SPECIAUX = ['mort', 'aspect', 'fin', 'jalon', 'fin_acte'];

/* Jetons de texte reconnus entre accolades (hors accords {m|f|nb}) */
export const JETONS = ['nom', 'vrainom', 'aspect', 'aspect_desc', 'nature', 'capa', 'capa_desc', 'defaut', 'defaut_desc'];

/* Scènes de départ selon l'origine */
export const DEPARTS = { peripherie: 'p_debut_peripherie', ville: 'p_debut_ville', orphelinat: 'p_debut_orphelinat', vassal: 'p_debut_vassal' };
