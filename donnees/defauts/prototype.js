/* =====================================================================
   DÉFAUTS DU PROTOTYPE (12). Un Défaut ne change jamais avec le rang.
   L'étape 2 portera la liste à environ 30, avec des règles d'attribution.
   ===================================================================== */
export default [
  { id: 'lievre', nom: 'Cœur de Lièvre', desc: "Face à une créature de rang supérieur au tien, une peur physique te paralyse quelques secondes." },
  { id: 'verre', nom: 'Visage de Verre', desc: "Tes émotions se lisent sur ton visage, et les créatures sentent tes intentions avant que tu agisses." },
  { id: 'froide', nom: 'Main Froide', desc: "Les soins des autres ne fonctionnent qu'à moitié sur toi." },
  { id: 'sang', nom: 'Lien de Sang', desc: "Chaque vie humaine que tu prends te laisse une blessure fantôme qui saigne pendant des jours." },
  { id: 'ombre', nom: 'Ombre Portée', desc: "Quand tu donnes des ordres ou mènes un groupe, tes Capacités faiblissent." },
  { id: 'rompu', nom: 'Serment Rompu', desc: "Les Souvenirs qu'on te donne se brisent au premier usage ; seuls ceux que tu gagnes toi-même t'obéissent." },
  { id: 'oeilleres', nom: 'Œillères', desc: "Tu ne peux pas lire les runes du Sort qui décrivent les créatures : tu ignores leur rang et leur classe." },
  { id: 'gouffre', nom: 'Faim de Gouffre', desc: "Le danger t'attire : chaque jour sans risque réel affaiblit ton corps." },
  { id: 'langue', nom: 'Langue Liée', desc: "Chaque mensonge que tu prononces te brûle la gorge, longtemps." },
  { id: 'dette', nom: 'Dette de Sang', desc: "Ceux que tu as sacrifiés te suivent. Tu entends leurs voix quand tu essaies de dormir." },
  { id: 'vide', nom: 'Écho du Vide', desc: "Ta voix porte mal dans le Royaume des Rêves : on t'entend à peine au-delà de quelques pas." },
  { id: 'appetit', nom: 'Appétit de Cendre', desc: "Tu dois manger trois fois plus qu'un humain normal, ou ton corps se consume." }
];

/* Défaut de base selon l'affinité la plus basse */
export const DEFAUT_PAR_AFFINITE = { courage: 'lievre', ruse: 'verre', compassion: 'froide', cruaute: 'sang', ambition: 'ombre', loyaute: 'rompu', curiosite: 'oeilleres', survie: 'gouffre' };
