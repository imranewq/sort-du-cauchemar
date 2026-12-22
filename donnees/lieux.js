/* =====================================================================
   LIEUX : carte (monde, position) et ambiance (amb = type de décor).
   Mondes : eveil, sud, reves, cauchemar1..5, audela.
   « groupe » = Cauchemar auquel le lieu appartient (une partie n'en voit qu'un).
   ===================================================================== */
export const MONDES = {
  eveil: 'Monde éveillé', sud: 'Quadrant Sud', reves: 'Royaume des Rêves',
  cauchemar1: 'Premier Cauchemar', cauchemar2: 'Deuxième Cauchemar', cauchemar3: 'Troisième Cauchemar',
  cauchemar4: 'Quatrième Cauchemar', cauchemar5: 'Cinquième Cauchemar', audela: 'Au-delà'
};

/* Nom affiché de chaque Cauchemar (groupe) sur la carte */
export const CAUCHEMARS = {
  col: 'Le Col des Mille Lames', nav: 'Le Lamentation', vaudrenne: 'La Quarantaine de Vaudrenne',
  cloches: 'Le Monastère des Cloches Muettes', mine: 'La Mine des Chanteurs',
  cour: 'La Cour du Roi Sans Visage', armee: 'La Neuvième Légion', lanternes: 'Le Bois des Lanternes Mortes',
  brasier: 'La Ville qui Brûle Chaque Nuit', iles: 'Les Îles Suspendues', tour: 'La Tour des Mille Rois', voix: 'La Voix du Sort'
};

export const LIEUX = {
  peripherie:     { nom: 'Les Périphéries', monde: 'eveil', amb: 'peripherie', x: 70, y: 215 },
  orphelinat:     { nom: "Orphelinat d'État n° 9", monde: 'eveil', amb: 'interieur', x: 125, y: 255 },
  ville:          { nom: 'NQSC — Quartiers centraux', monde: 'eveil', amb: 'ville_nuit', x: 190, y: 150 },
  quartier_haut:  { nom: 'Les Hauts-Quartiers', monde: 'eveil', amb: 'ville_nuit', x: 255, y: 90 },
  poste_police:   { nom: 'Poste de police du secteur Est', monde: 'eveil', amb: 'interieur', x: 120, y: 165 },
  centre_sommeil: { nom: 'Centre de confinement des Dormeurs', monde: 'eveil', amb: 'interieur', x: 205, y: 220 },
  academie:       { nom: "Académie de l'Éveil", monde: 'eveil', amb: 'academie', x: 330, y: 160 },
  aca_dortoirs:   { nom: 'Académie — Dortoirs', monde: 'eveil', amb: 'interieur', x: 368, y: 188 },
  aca_arene:      { nom: "Académie — Salle d'armes", monde: 'eveil', amb: 'interieur', x: 368, y: 130 },
  aca_bibli:      { nom: 'Académie — Bibliothèque des Cauchemars', monde: 'eveil', amb: 'interieur', x: 300, y: 122 },
  aca_cour:       { nom: 'Académie — Cour enneigée', monde: 'eveil', amb: 'academie', x: 300, y: 198 },
  aca_examen:     { nom: "Académie — Salle d'examen", monde: 'eveil', amb: 'interieur', x: 335, y: 228 },
  aca_fosse:      { nom: 'Académie — La Fosse', monde: 'eveil', amb: 'ossuaire', x: 385, y: 100 },
  aca_terrain:    { nom: "Académie — Le terrain d'exercice", monde: 'eveil', amb: 'neige', x: 385, y: 230 },
  hopital:        { nom: 'Hôpital des Éveillés', monde: 'eveil', amb: 'interieur', x: 245, y: 255 },
  siege_valor:    { nom: 'Siège du Clan Valor', monde: 'eveil', amb: 'ville_nuit', x: 55, y: 95 },
  residence_song: { nom: 'Résidence du Clan Song', monde: 'eveil', amb: 'interieur', x: 190, y: 55 },
  qg_gouv:        { nom: 'QG des Éveillés du gouvernement', monde: 'eveil', amb: 'interieur', x: 150, y: 100 },
  porte_peripherie: { nom: 'La Porte des Périphéries', monde: 'eveil', amb: 'cendres', x: 40, y: 250 },
  sud_port:       { nom: 'Port d’évacuation', monde: 'sud', amb: 'neige', x: 290, y: 90 },
  sud_route:      { nom: 'La Route des Glaces', monde: 'sud', amb: 'neige', x: 170, y: 170 },
  sud_falaise:    { nom: 'La Falaise du Dernier Convoi', monde: 'sud', amb: 'neige', x: 330, y: 150 },
  // Premier Cauchemar : le Col
  col_forteresse: { nom: 'La Forteresse du Col', monde: 'cauchemar1', groupe: 'col', amb: 'neige', x: 200, y: 150 },
  col_remparts:   { nom: 'Les Remparts Gelés', monde: 'cauchemar1', groupe: 'col', amb: 'neige', x: 200, y: 70 },
  col_crypte:     { nom: 'La Crypte des Commandants', monde: 'cauchemar1', groupe: 'col', amb: 'interieur', x: 115, y: 220 },
  col_sentier:    { nom: 'Le Sentier des Pendus', monde: 'cauchemar1', groupe: 'col', amb: 'neige', x: 305, y: 230 },
  // Premier Cauchemar : le Lamentation
  nav_pont:       { nom: 'Le Pont du Lamentation', monde: 'cauchemar1', groupe: 'nav', amb: 'mer_noire', x: 200, y: 140 },
  nav_cale:       { nom: 'La Cale Inondée', monde: 'cauchemar1', groupe: 'nav', amb: 'interieur', x: 200, y: 230 },
  nav_cabine:     { nom: 'La Cabine du Capitaine', monde: 'cauchemar1', groupe: 'nav', amb: 'interieur', x: 290, y: 120 },
  nav_mat:        { nom: 'Le Nid-de-Pie', monde: 'cauchemar1', groupe: 'nav', amb: 'mer_noire', x: 200, y: 50 },
  nav_epave:      { nom: "L'Épave Jumelle", monde: 'cauchemar1', groupe: 'nav', amb: 'brume', x: 70, y: 180 },
  // Premier Cauchemar : la Quarantaine de Vaudrenne
  vau_fosse:      { nom: 'La Fosse Saint-Gilles', monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'pluie', x: 90, y: 200 },
  vau_rues:       { nom: 'Les Rues de Vaudrenne', monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'pluie', x: 200, y: 160 },
  vau_tanneries:  { nom: 'Le Quartier des Tanneries', monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'pluie', x: 300, y: 230 },
  vau_hospice:    { nom: "L'Hospice des Bec", monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'interieur', x: 135, y: 110 },
  vau_remparts:   { nom: 'Le Cordon des Remparts', monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'pluie', x: 330, y: 80 },
  vau_cathedrale: { nom: 'La Cathédrale Saint-Gilles', monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'temple', x: 220, y: 70 },
  vau_ossuaire:   { nom: "L'Ossuaire Noyé", monde: 'cauchemar1', groupe: 'vaudrenne', amb: 'ossuaire', x: 220, y: 270 },
  // Premier Cauchemar : le Monastère des Cloches Muettes
  clo_cellule:    { nom: 'Les Cellules des Novices', monde: 'cauchemar1', groupe: 'cloches', amb: 'interieur', x: 120, y: 220 },
  clo_cloitre:    { nom: 'Le Cloître Muet', monde: 'cauchemar1', groupe: 'cloches', amb: 'falaise', x: 200, y: 170 },
  clo_refectoire: { nom: 'Le Réfectoire', monde: 'cauchemar1', groupe: 'cloches', amb: 'interieur', x: 280, y: 215 },
  clo_recluserie: { nom: 'La Recluserie', monde: 'cauchemar1', groupe: 'cloches', amb: 'interieur', x: 80, y: 130 },
  clo_falaise:    { nom: "L'Escalier de la Falaise", monde: 'cauchemar1', groupe: 'cloches', amb: 'falaise', x: 330, y: 260 },
  clo_grottes:    { nom: 'Les Grottes des Battants', monde: 'cauchemar1', groupe: 'cloches', amb: 'ossuaire', x: 330, y: 120 },
  clo_clocher:    { nom: 'Le Clocher de la Cloche Mère', monde: 'cauchemar1', groupe: 'cloches', amb: 'temple', x: 200, y: 60 },
  // Premier Cauchemar : la Mine des Chanteurs
  mine_cage:      { nom: 'La Cage des Esclaves', monde: 'cauchemar1', groupe: 'mine', amb: 'mine', x: 90, y: 110 },
  mine_galerie:   { nom: 'Les Galeries Blanches', monde: 'cauchemar1', groupe: 'mine', amb: 'mine', x: 190, y: 160 },
  mine_puits:     { nom: 'Le Puits du Treuil', monde: 'cauchemar1', groupe: 'mine', amb: 'mine', x: 200, y: 50 },
  mine_porion:    { nom: 'La Loge du Porion', monde: 'cauchemar1', groupe: 'mine', amb: 'interieur', x: 300, y: 100 },
  mine_anciennes: { nom: 'Les Galeries des Anciens', monde: 'cauchemar1', groupe: 'mine', amb: 'mine', x: 80, y: 230 },
  mine_lac:       { nom: 'Le Lac de Saumure', monde: 'cauchemar1', groupe: 'mine', amb: 'lac_sel', x: 230, y: 270 },
  // Royaume des Rêves
  rivage_oublie:  { nom: 'Le Rivage Oublié', monde: 'reves', amb: 'mer_noire', x: 90, y: 215 },
  labyrinthe:     { nom: 'Le Labyrinthe de Corail', monde: 'reves', amb: 'brume', x: 140, y: 170 },
  mer_sombre:     { nom: 'La Mer Sombre', monde: 'reves', amb: 'mer_noire', x: 55, y: 262 },
  rivage_statue:  { nom: 'Le Chevalier Agenouillé', monde: 'reves', amb: 'mer_noire', x: 110, y: 240 },
  corail_vif:     { nom: 'Les Jardins de Corail Vif', monde: 'reves', amb: 'brume', x: 175, y: 205 },
  cite_temple:    { nom: "Le Temple d'Effie", monde: 'reves', amb: 'ruines', x: 190, y: 100 },
  cite_sombre:    { nom: 'La Cité Sombre', monde: 'reves', amb: 'ruines', x: 220, y: 135 },
  chateau:        { nom: 'Le Château Lumineux', monde: 'reves', amb: 'interieur', x: 260, y: 160 },
  fleche_ecarlate:{ nom: 'La Flèche Écarlate', monde: 'reves', amb: 'cendres', x: 245, y: 60 },
  plaine_dieux:   { nom: 'La Plaine des Dieux Morts', monde: 'reves', amb: 'ruines', x: 300, y: 250 },
  machoire:       { nom: 'La Mâchoire du Dieu', monde: 'reves', amb: 'ruines', x: 285, y: 215 },
  domaine_valor:  { nom: 'Le Domaine de Valor', monde: 'reves', amb: 'neige', x: 370, y: 210 },
  domaine_song:   { nom: 'Le Domaine de Song', monde: 'reves', amb: 'temple', x: 370, y: 280 },
  citadelle_libre:{ nom: 'La Citadelle des Sans-Clan', monde: 'reves', amb: 'brume', x: 330, y: 220 },
  glaciere:       { nom: 'La Glacière', monde: 'reves', amb: 'neige', x: 335, y: 180 },
  concile:        { nom: 'Le Concile des Souverains', monde: 'reves', amb: 'temple', x: 250, y: 290 },
  couture:        { nom: 'La Couture', monde: 'reves', amb: 'ruines', x: 350, y: 247 },
  // Deuxièmes Cauchemars
  cour_salle:     { nom: 'La Salle du Trône Doré', monde: 'cauchemar2', groupe: 'cour', amb: 'temple', x: 200, y: 130 },
  cour_cuisines:  { nom: 'Les Cuisines du Palais', monde: 'cauchemar2', groupe: 'cour', amb: 'interieur', x: 110, y: 220 },
  cour_jardins:   { nom: 'Les Jardins Pétrifiés', monde: 'cauchemar2', groupe: 'cour', amb: 'brume', x: 300, y: 220 },
  cour_tour:      { nom: 'La Tour de la Chancelière', monde: 'cauchemar2', groupe: 'cour', amb: 'interieur', x: 310, y: 70 },
  arm_camp:       { nom: 'Le Camp de la Neuvième', monde: 'cauchemar2', groupe: 'armee', amb: 'desert', x: 80, y: 230 },
  arm_desert:     { nom: 'Le Désert de Verre Rouge', monde: 'cauchemar2', groupe: 'armee', amb: 'desert', x: 170, y: 160 },
  arm_oasis:      { nom: "L'Oasis Impossible", monde: 'cauchemar2', groupe: 'armee', amb: 'desert', x: 250, y: 220 },
  arm_cite:       { nom: 'La Cité Promise', monde: 'cauchemar2', groupe: 'armee', amb: 'desert', x: 320, y: 80 },
  lan_village:    { nom: 'Dernier-Feu', monde: 'cauchemar2', groupe: 'lanternes', amb: 'bois', x: 200, y: 190 },
  lan_bois:       { nom: 'Le Bois des Lanternes Mortes', monde: 'cauchemar2', groupe: 'lanternes', amb: 'bois', x: 310, y: 110 },
  lan_cave:       { nom: 'La Cave aux Ardoises', monde: 'cauchemar2', groupe: 'lanternes', amb: 'interieur', x: 110, y: 230 },
  lan_mat:        { nom: 'Le Mât de la Dernière Lanterne', monde: 'cauchemar2', groupe: 'lanternes', amb: 'bois', x: 190, y: 90 },
  // Troisième Cauchemar
  brasier_cachot: { nom: 'Les Cachots Impériaux', monde: 'cauchemar3', groupe: 'brasier', amb: 'interieur', x: 100, y: 230 },
  brasier_place:  { nom: 'La Place des Bûchers', monde: 'cauchemar3', groupe: 'brasier', amb: 'cendres', x: 200, y: 160 },
  brasier_palais: { nom: 'Le Palais de Braise', monde: 'cauchemar3', groupe: 'brasier', amb: 'cendres', x: 300, y: 70 },
  ile_basse:      { nom: 'Basse-Corde', monde: 'cauchemar3', groupe: 'iles', amb: 'ciel', x: 200, y: 170 },
  ile_chaine:     { nom: 'La Chaîne', monde: 'cauchemar3', groupe: 'iles', amb: 'ciel', x: 210, y: 110 },
  ile_prieure:    { nom: 'Le Prieuré des Rivets', monde: 'cauchemar3', groupe: 'iles', amb: 'temple', x: 320, y: 140 },
  ile_dessous:    { nom: 'Le Dessous', monde: 'cauchemar3', groupe: 'iles', amb: 'ciel', x: 130, y: 240 },
  ile_main:       { nom: 'La Main', monde: 'cauchemar3', groupe: 'iles', amb: 'ciel', x: 190, y: 45 },
  brasier_canaux: { nom: 'Les Canaux de Suie', monde: 'cauchemar3', groupe: 'brasier', amb: 'brume', x: 90, y: 110 },
  // Quatrième Cauchemar
  tour_base:      { nom: 'Le Pied de la Tour', monde: 'cauchemar4', groupe: 'tour', amb: 'cendres', x: 200, y: 260 },
  tour_fer:       { nom: 'Le Niveau du Fer', monde: 'cauchemar4', groupe: 'tour', amb: 'interieur', x: 110, y: 200 },
  tour_miroirs:   { nom: 'La Galerie des Miroirs', monde: 'cauchemar4', groupe: 'tour', amb: 'temple', x: 290, y: 160 },
  tour_mendiant:  { nom: 'Le Niveau du Mendiant', monde: 'cauchemar4', groupe: 'tour', amb: 'brume', x: 120, y: 110 },
  tour_sommet:    { nom: 'Le Sommet des Mille Rois', monde: 'cauchemar4', groupe: 'tour', amb: 'neige', x: 220, y: 50 },
  // Acte VIII et Cinquième Cauchemar
  archives_silence: { nom: 'Les Archives du Silence', monde: 'eveil', amb: 'interieur', x: 330, y: 215 },
  porte_premiere: { nom: 'La Première Porte', monde: 'audela', amb: 'temple', x: 120, y: 200 },
  au_dela:        { nom: "L'Autre Côté", monde: 'cauchemar5', groupe: 'voix', amb: 'neant', x: 220, y: 140 },
  ad_maillons:    { nom: 'Le Long de la Chaîne', monde: 'cauchemar5', groupe: 'voix', amb: 'neant', x: 160, y: 190 },
  ad_table:       { nom: 'La Table des Dieux', monde: 'cauchemar5', groupe: 'voix', amb: 'neant', x: 270, y: 200 },
  ad_veilleur:    { nom: 'La Porte du Veilleur', monde: 'cauchemar5', groupe: 'voix', amb: 'neant', x: 330, y: 130 }
};
