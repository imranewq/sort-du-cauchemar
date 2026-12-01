/* =====================================================================
   DÉFAUTS DU PROTOTYPE (12). Un Défaut ne change jamais avec le rang.
   Le champ « poids » (attribution par score) est décrit dans
   src/moteur/aspect.js (scoreDefaut). Les Défauts de base viennent de
   l'affinité la plus basse (« bas »).
   ===================================================================== */
export default [
  { id: 'lievre', nom: 'Cœur de Lièvre', desc: "Face à une créature de rang supérieur au tien, une peur physique te paralyse quelques secondes.",
    poids: { bas: { courage: 1 }, compteurs: { peur: 1.5 } } },
  { id: 'verre', nom: 'Visage de Verre', desc: "Tes émotions se lisent sur ton visage, et les créatures sentent tes intentions avant que tu agisses.",
    poids: { bas: { ruse: 1 }, traits: { mensonge: -1 } } },
  { id: 'froide', nom: 'Main Froide', desc: "Les soins des autres ne fonctionnent qu'à moitié sur toi.",
    poids: { bas: { compassion: 1 }, traits: { seul: 0.5 } } },
  { id: 'sang', nom: 'Lien de Sang', desc: "Chaque vie humaine que tu prends te laisse une blessure fantôme qui saigne pendant des jours.",
    poids: { bas: { cruaute: 0.8 }, haut: { compassion: 0.3 }, traits: { morts: 0.5 } } },
  { id: 'ombre', nom: 'Ombre Portée', desc: "Quand tu donnes des ordres ou mènes un groupe, tes Capacités faiblissent.",
    poids: { bas: { ambition: 0.7 }, traits: { allies: 0.3 } } },
  { id: 'rompu', nom: 'Serment Rompu', desc: "Les Souvenirs qu'on te donne se brisent au premier usage ; seuls ceux que tu gagnes toi-même t'obéissent.",
    poids: { bas: { loyaute: 1 }, traits: { trahison: 1 } } },
  { id: 'oeilleres', nom: 'Œillères', desc: "Tu ne peux pas lire les runes du Sort qui décrivent les créatures : tu ignores leur rang et leur classe.",
    poids: { bas: { curiosite: 1 }, traits: { secret: -2 } } },
  { id: 'gouffre', nom: 'Faim de Gouffre', desc: "Le danger t'attire : chaque jour sans risque réel affaiblit ton corps.",
    poids: { bas: { survie: 1 }, haut: { courage: 0.3 } } },
  { id: 'langue', nom: 'Langue Liée', desc: "Chaque mensonge que tu prononces te brûle la gorge, longtemps.",
    poids: { exige: 'compte:mensonge>=2', compteurs: { mensonge: 2 }, haut: { ruse: 0.3 } } },
  { id: 'dette', nom: 'Dette de Sang', desc: "Ceux que tu as sacrifiés te suivent. Tu entends leurs voix quand tu essaies de dormir.",
    poids: { exige: 'flag:sacrifie / compte:sacrifice>=1', traits: { sacrifice: 2.5 }, haut: { compassion: 0.6, loyaute: 0.3 } } },
  { id: 'vide', nom: 'Écho du Vide', desc: "Ta voix porte mal dans le Royaume des Rêves : on t'entend à peine au-delà de quelques pas.",
    poids: { traits: { seul: 2.5, allies: -0.5 }, compteurs: { solitude: 1 } } },
  { id: 'appetit', nom: 'Appétit de Cendre', desc: "Tu dois manger trois fois plus qu'un humain normal, ou ton corps se consume.",
    poids: { atags: { faim: 5 }, haut: { survie: 0.3 } } }
];
