/* =====================================================================
   NOUVEAUX DÉFAUTS (étape 2) — créations originales.
   Un Défaut ne change jamais avec le rang.
   Poids : voir src/moteur/aspect.js (scoreDefaut).
   - bas / haut : affinité trop basse ou trop haute par rapport à la moyenne ;
   - traits, flags, compteurs (peur, solitude, cruaute, trahison…) ;
   - atags : étiquettes de l'Aspect reçu ; cauchemar : Cauchemar traversé.
   ===================================================================== */
const SACRIFICE = 'flag:sacrifie / compte:sacrifice>=1';

export default [
  /* --- Excès d'une affinité --- */
  { id: 'aimant', nom: 'Aimant à Monstres',
    desc: "Les créatures du Cauchemar te choisissent en premier. Dans une foule, c'est vers toi qu'elles se tournent, comme si ton âme les appelait.",
    poids: { haut: { courage: 0.7 }, traits: { exploit: 1.5 }, flags: { defi_chose: 1, face_a_face: 1 } } },
  { id: 'soif_rang', nom: 'Soif de Rang',
    desc: "Tu ne peux pas refuser le défi d'un être plus puissant que toi. Ton corps avance avant que ta raison ait fini de parler.",
    poids: { haut: { ambition: 0.9 }, flags: { savoir_sort: 0.5, pacte_chose: 1, mine_defie_orbec: 1.5, col_choix_commande: 1, clo_successeur: 1.5, nav_commande: 1.5, col_regard_vael: 1 } } },
  { id: 'appel_portes', nom: 'Appel des Portes',
    desc: "Les Portes du Cauchemar t'appellent. Quand l'une d'elles s'ouvre près de toi, tu dois lutter pour ne pas marcher vers elle.",
    poids: { haut: { curiosite: 0.45 }, flags: { vu_crypte: 1, vu_epave: 1, vu_cale: 0.5 } } },
  { id: 'carnage', nom: 'Rire Rouge',
    desc: "Une fois le combat commencé, tu ne sais plus t'arrêter. Tant que quelque chose bouge encore, ta main continue de frapper.",
    poids: { haut: { cruaute: 0.6 }, compteurs: { cruaute: 1 }, flags: { capitaine_jete: 1.5 } } },
  { id: 'ombre_bavarde', nom: 'Ombre Bavarde',
    desc: "Ton ombre répète tes secrets à voix basse. Ceux qui savent écouter les ombres apprennent tout ce que tu caches.",
    poids: { haut: { ruse: 0.6 }, traits: { mensonge: 0.7, secret: 1 } } },
  { id: 'coeur_poreux', nom: 'Cœur Poreux',
    desc: "Tu ressens la douleur de toute créature blessée près de toi, même celle de tes ennemis. Chaque coup que tu portes, tu le reçois un peu.",
    poids: { haut: { compassion: 0.6 }, traits: { sacrifice: -2, allies: 0.5 } } },
  { id: 'allegeance', nom: "Chaîne d'Allégeance",
    desc: "Ton âme se lie à ceux que tu sers. Si l'un d'eux meurt, tes Capacités s'éteignent pendant un jour entier.",
    poids: { haut: { loyaute: 0.6 }, traits: { allies: 1 }, flags: { promesse_maison: 1 } } },
  { id: 'fuite', nom: 'Instinct de Fuite',
    desc: "Gravement blessé{|e}, ton corps fuit tout seul. Tu ne décides plus : tes jambes t'emportent, même loin de ceux qui ont besoin de toi.",
    poids: { haut: { survie: 0.45 }, bas: { courage: 0.35 }, compteurs: { peur: 0.8 }, flags: { fuite_sentier: 1.5 } } },

  /* --- Ce que le joueur a fait --- */
  { id: 'parjure', nom: 'Marque du Parjure',
    desc: "Une marque que toi seul{|e} ne vois pas s'est posée sur ton visage. Les êtres d'âme la sentent : ils savent que tu as trahi.",
    poids: { exige: 'compte:trahison>=1 / compte:mensonge>=2 / flag:offrande_promise / flag:capitaine_appat', traits: { trahison: 2, mensonge: 0.7 }, bas: { loyaute: 0.4 }, flags: { offrande_promise: 1.5, capitaine_appat: 1.5 } } },
  { id: 'faim_rouge', nom: 'Faim Rouge',
    desc: "Le sang des autres a payé ton passage. Maintenant ton âme en réclame : sans une vie prise de temps en temps, tu t'affaiblis.",
    poids: { exige: SACRIFICE, traits: { sacrifice: 2.5 }, haut: { cruaute: 0.8, ambition: 0.3 }, bas: { compassion: 0.4 }, flags: { mine_fin_dime: 2, col_appat_fait: 1.5, nav_fin_pacte: 2, clo_fin_offrande: 2, vau_endurci: 1.5, clo_endurci: 1.5, mine_endurci: 1.5 } } },
  { id: 'porte_malheur', nom: 'Porte-Malheur',
    desc: "Ceux qui restent trop longtemps près de toi finissent par mourir. Pas toujours. Assez souvent pour qu'on le remarque.",
    poids: { traits: { morts: 1.5, sacrifice: 0.5 }, flags: { odo_mort: 1.5, capitaine_jete: 0.5 } } },
  { id: 'sceau', nom: 'Sceau du Silence',
    desc: "Tu ne peux pas raconter ce que tu as vu dans ton Premier Cauchemar. Les mots meurent dans ta bouche, et ce savoir reste prisonnier.",
    poids: { exige: 'flag:secret_col / flag:secret_nav / flag:secret_vau / flag:secret_clo / flag:secret_mine', traits: { secret: 2 }, haut: { curiosite: 0.3 } } },
  { id: 'odeur_proie', nom: 'Odeur de Proie',
    desc: "Les créatures sentent ton sang de très loin, même quand tu ne saignes pas. Tu ne passes jamais inaperçu{|e} longtemps.",
    poids: { bas: { survie: 0.5 }, traits: { ennemis: 1.5 }, flags: { louveteau: 1 } } },
  { id: 'yeux_ouverts', nom: 'Yeux Ouverts',
    desc: "Tu ne rêves plus. Tu dors à peine, et jamais assez. Chaque nuit qui passe te laisse un peu plus usé{|e}.",
    poids: { compteurs: { peur: 1.5 }, traits: { morts: 1 }, flags: { journal_epave: 2, vu_crypte: 1, doute_rite: 1, legende: 0.5 }, bas: { courage: 0.3 } } },
  { id: 'oubli', nom: 'Mémoire Trouée',
    desc: "Chaque fois que ton âme grandit, un visage s'efface. Un jour, tu ne sauras plus qui tu étais avant le Sort.",
    poids: { haut: { ambition: 0.6 }, bas: { loyaute: 0.7 }, flags: { savoir_sort: 1, carte_volee: 1, clo_propose_nom: 2, mine_donne_nom: 2, col_denonce_mira: 2, nav_propose_delia: 2 }, traits: { allies: -0.5, trahison: 0.7 } } },

  /* --- Liés à l'Aspect reçu --- */
  { id: 'aura', nom: 'Aura Glaçante',
    desc: "Les humains ordinaires ont peur de toi sans savoir pourquoi. Les enfants pleurent, les chiens grognent, les portes se ferment.",
    poids: { atags: { inquietant: 4 }, haut: { cruaute: 0.3 } } },
  { id: 'moitie', nom: "Moitié d'Âme",
    desc: "Seul{|e}, tes Capacités ne valent que la moitié de ce qu'elles devraient. Ton âme a besoin d'un autre pour être entière.",
    poids: { atags: { equipe: 2.5 }, traits: { allies: 0.5 }, haut: { loyaute: 0.3 } } },

  /* --- Liés au Premier Cauchemar --- */
  { id: 'morsure_froid', nom: 'Morsure du Froid',
    desc: "Le froid du Col est resté dans tes os. Tu as toujours froid, et quand la température baisse, tes gestes ralentissent.",
    poids: { cauchemar: 'col', seulCauchemar: true, bonusCauchemar: 4, flags: { fuite_sentier: 1.5, image_neige: 1, col_citerne_seul: 1.5, col_fin_aube: 2, col_sentier_inconnu: 1, ev_col_bottes: -1 }, bas: { survie: 0.3 } } },
  { id: 'eau_noire', nom: "Peur de l'Eau Noire",
    desc: "L'eau profonde te paralyse. Devant un lac, une mer ou même un puits, ton corps refuse d'avancer.",
    poids: { cauchemar: 'nav', seulCauchemar: true, bonusCauchemar: 3, flags: { connait_chose: 0.5, image_mer: 1, nav_regarde_eau: 2, nav_marque: 2, nav_regarde_visages: 1.5, nav_yeux_fermes: 1 }, bas: { courage: 0.3 } } }
];
