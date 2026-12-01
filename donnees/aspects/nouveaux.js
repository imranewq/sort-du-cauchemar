/* =====================================================================
   NOUVEAUX ASPECTS (étape 2) — créations originales.
   A(id, paire, tags, nom, description, poids, [6 capacités])
   Les capacités suivent les rangs : dormeur, eveille, maitre, saint,
   supreme, sacre.
   Le champ « poids » est décrit dans src/moteur/aspect.js.
   Familles :
   - exploits : réservés à ceux qui ont accompli un exploit (flag exploit) ;
   - secrets : réservés à ceux qui ont percé un secret (flag secret_*) ;
   - sacrifices : réservés à ceux qui ont sacrifié quelqu'un ;
   - trahisons : mensonges, doubles jeux, alliés vendus ;
   - alliances : nourris par les liens gardés en vie ;
   - Aspects propres à un Premier Cauchemar (seulCauchemar).
   ===================================================================== */
const L = [];
const A = (id, paire, tags, nom, desc, poids, d, e, m, s, sup, sac) =>
  L.push({ id, paires: [paire], tags, nom, desc, poids, capa: { dormeur: d, eveille: e, maitre: m, saint: s, supreme: sup, sacre: sac } });

const SACRIFICE = 'flag:sacrifie / compte:sacrifice>=1';
const TRAHISON = 'compte:trahison>=1 / compte:mensonge>=2 / flag:capitaine_appat / flag:offrande_promise / flag:fausse_offrande';

/* ---------------------------------------------------------------------
   EXPLOITS
   --------------------------------------------------------------------- */
A('tueur_geants', 'courage+ambition', 'exploit', 'Tueur de Géants',
  "Plus ton ennemi est grand, plus ta main est sûre. Le Sort a vu ce que tu as abattu, et il t'a taillé{|e} pour recommencer.",
  { exige: 'flag:exploit', traits: { exploit: 3 }, flags: { face_a_face: 1.5, lame_funeraire: 1, harpon: 1, col_fin_force: 3, col_louve_tuee: 1.5, vau_fin_clou: 2.5, clo_fin_sonne: 2.5, mine_fin_coeur: 2.5 } },
  ['Mesure du Colosse', "Face à une créature plus grande que toi, tu vois d'instinct où son poids la rend lente."],
  ['Coup Montant', "Tes coups portés vers le haut frappent avec la force de ceux qui tombent."],
  ['La Chute des Tours', "Une créature que tu as blessée aux jambes ne se relève qu'au prix d'un effort terrible."],
  ['Abatteur de Titans', "Ta force grandit avec la taille de ton adversaire, sans limite connue."],
  ['Le Géant Couché', "Ce que tu fais tomber ne se relève pas. Les colosses de tout un Domaine te reconnaissent et reculent."],
  ['La Mesure du Monde', "Rien n'est trop grand pour toi. Même une montagne vivante n'est qu'une proie plus lente."]);

A('chant_bravoure', 'courage+compassion', 'exploit equipe', 'Chant de Bravoure',
  "Ce que tu as fait se raconte déjà. Et chaque fois qu'on le raconte, ceux qui t'écoutent tiennent un peu plus longtemps.",
  { exige: 'flag:exploit', traits: { exploit: 2, allies: 1 }, flags: { mira_sauvee: 1, bram_sauve: 1 } },
  ['Récit', "Quand tu racontes une victoire, ceux qui t'écoutent oublient un instant leur peur."],
  ['Refrain de Guerre', "Un cri, une phrase : tes alliés retrouvent leur souffle et leur prise sur leurs armes."],
  ['Strophe Ardente', "Tant que tu combats à découvert, tes alliés frappent comme s'ils étaient déjà vainqueurs."],
  ['La Légende en Marche', "Ton nom seul suffit à arrêter une déroute. Les fuyards se retournent et reviennent."],
  ['L’Épopée Vivante', "Les armées qui portent ton histoire ne connaissent plus la panique."],
  ['Le Chant Qui Survit', "Même après ta mort, ton chant continuerait de donner du courage. Le Sort l'a déjà retenu."]);

A('voleur_couronnes', 'ruse+ambition', 'exploit', 'Voleur de Couronnes',
  "Tu as pris quelque chose à plus puissant que toi, et tu as aimé ça. Ton âme garde le goût de ce qui ne t'appartenait pas.",
  { exige: 'flag:exploit / flag:capitaine_enferme', traits: { exploit: 2, mensonge: 1 }, flags: { capitaine_enferme: 3, couteau: 1.5, cle_cabine: 1.5 } },
  ['Main Légère', "Tu peux prendre un objet à une créature sans qu'elle le sente, si elle est distraite."],
  ['Larcin d’Âme', "Un coup réussi vole un peu de la force de ta cible, qui passe en toi pour quelques instants."],
  ['Couronne Empruntée', "Tu peux voler une Capacité que tu viens de voir, et t'en servir une fois."],
  ['Le Trône Vide', "Tu prends la place d'un chef ennemi : ses troupes hésitent à qui obéir."],
  ['Le Roi des Larrons', "Tu voles un titre, un serment, une loyauté, et le Sort te les reconnaît."],
  ['La Couronne de Tous', "Rien n'appartient à personne en ta présence. Même la puissance d'un dieu peut changer de main."]);

A('briseur_rites', 'courage+curiosite', 'exploit', 'Briseur de Rites',
  "Les Cauchemars ont des règles. Tu as compris qu'elles étaient faites pour être brisées, et le Sort t'a laissé{|e} faire.",
  { exige: 'flag:exploit', traits: { exploit: 2 }, flags: { doute_rite: 2.5, defi_chose: 2 } },
  ['La Faille de la Règle', "Tu sens quand une créature obéit à une loi qu'elle ne peut pas enfreindre."],
  ['Rupture', "Tu peux briser un sceau, un cercle ou une barrière rituelle en la frappant de plein fouet."],
  ['L’Exception', "Une fois par jour, une règle d'un lieu maudit ne s'applique pas à toi."],
  ['Le Rite Renversé', "Tu retournes un rituel contre ceux qui l'accomplissent."],
  ['Sans Loi', "Les règles des Cauchemars plient autour de toi comme de l'herbe sous le vent."],
  ['Le Briseur', "Tu peux casser une loi du Sort lui-même. Une seule. Et le monde s'en souviendra."]);

A('sommet_chaine', 'cruaute+survie', 'exploit inquietant', 'Sommet de la Chaîne',
  "Tu as mangé plus fort que toi. Maintenant, les prédateurs te sentent et ils s'écartent.",
  { exige: 'flag:exploit / flag:remarque', traits: { exploit: 2, sacrifice: 1 }, flags: { remarque: 2.5, louveteau: -2, face_a_face: 1 } },
  ['Odeur du Chasseur', "Les créatures plus faibles que toi évitent de t'attaquer en premier."],
  ['Morsure Dominante', "Une créature que tu blesses perd le goût de se battre."],
  ['Le Territoire', "Tu marques un lieu : les créatures de ton rang ou en dessous n'osent plus y entrer."],
  ['L’Apex', "Tu deviens plus fort{|e} à chaque prédateur que tu abats, pour toute la journée."],
  ['Le Trône des Bêtes', "Les Créatures du Cauchemar d'une région entière te reconnaissent comme leur maître."],
  ['Rien au-dessus', "Il n'y a plus de chaîne alimentaire. Il y a toi, et ce qui a peur."]);

A('serment_victoire', 'courage+loyaute', 'exploit equipe', 'Serment de Victoire',
  "Tu as promis de gagner, et tu as gagné. Le Sort a pris cette promesse au sérieux.",
  { exige: 'flag:exploit', traits: { exploit: 2, allies: 1, mensonge: -1 }, flags: { promesse_maison: 1.5, defi_chose: 1 } },
  ['Parole Donnée', "Quand tu promets à voix haute de vaincre, tes forces augmentent jusqu'à la fin du combat."],
  ['Serment Partagé', "Les alliés qui jurent avec toi reçoivent une part de cette force."],
  ['La Bannière Jurée', "Tant que ton serment n'est pas rompu, tu ne peux pas être mis{|e} hors de combat."],
  ['Le Vœu de Fer', "Un serment tenu te donne une Capacité temporaire, taillée pour la victoire promise."],
  ['La Victoire Promise', "Ce que tu jures de vaincre se sait condamné. Il tremble avant même le premier coup."],
  ['Le Serment du Monde', "Ta parole devient une loi. Ce que tu promets arrive, ou le monde se brise en essayant."]);

/* ---------------------------------------------------------------------
   SECRETS
   --------------------------------------------------------------------- */
A('heritier_tombes', 'courage+curiosite', 'secret', 'Héritier des Tombes',
  "Tu as pris l'arme d'un mort, et le mort ne t'en a pas voulu. Les guerriers enterrés te reconnaissent comme l'un des leurs.",
  { exige: 'flag:secret_col', flags: { lame_funeraire: 1.5, vu_crypte: 1 } },
  ['Écho Funèbre', "Près d'une tombe, tu entends les derniers mots de celui qui y repose."],
  ['La Garde des Morts', "Un guerrier mort se lève à tes côtés le temps d'un combat, puis se recouche."],
  ['Armes Anciennes', "Les armes trouvées dans les tombes t'obéissent comme si tu les avais toujours portées."],
  ['La Légion d’Os', "Tu peux réveiller toute une crypte, et les morts combattent pour toi jusqu'à l'aube."],
  ['Le Seigneur des Tertres', "Les morts d'une région entière marchent quand tu les appelles."],
  ['L’Héritage', "Tu portes la force de tous les guerriers qui sont morts avant toi."]);

A('harponneur', 'loyaute+curiosite', 'secret', 'Harponneur des Profondeurs',
  "Le harpon de nacre t'a choisi{|e}. Depuis, tu sens ce qui nage sous toi, même quand il n'y a pas d'eau.",
  { exige: 'flag:secret_nav', flags: { harpon: 4, journal_epave: 1 } },
  ['Sens du Fond', "Tu sens la présence des grandes créatures sous la surface : eau, sable ou pierre."],
  ['Ligne de Nacre', "Une ligne d'âme relie ton arme à ta cible. Tu peux la ramener vers toi."],
  ['Le Coup des Abysses', "Ton arme traverse l'eau, la brume ou la roche comme si elles n'existaient pas."],
  ['Le Harpon Royal', "Une fois ferrée, aucune créature ne peut t'échapper, quelle que soit sa taille."],
  ['Le Pêcheur de Léviathans', "Tu tires des profondeurs ce que personne n'avait jamais vu remonter."],
  ['L’Abîme Ferré', "Tu peux harponner un Domaine entier et le tirer vers toi."]);

A('oeil_runes', 'ruse+curiosite', 'secret', 'Œil des Runes Cachées',
  "Tu as vu ce que le Sort ne montre pas. Depuis, ses runes se lisent un peu trop bien pour toi.",
  { exige: 'flag:secret_col / flag:secret_nav / flag:savoir_sort & flag:exploit', traits: { secret: 2 }, flags: { savoir_sort: 2, soupcon_sunny: 1 } },
  ['Lecture Profonde', "Tu lis dans les runes d'une créature une ligne de plus que les autres."],
  ['La Rune Oubliée', "Tu devines le Défaut d'une créature en la regardant longtemps."],
  ['Sous-Texte', "Tu vois les runes des objets et des lieux, pas seulement celles des êtres."],
  ['La Grammaire du Sort', "Tu comprends comment le Sort décide. Parfois, tu devines ce qu'il va décider."],
  ['Le Livre Ouvert', "Rien ne t'est caché : ni le rang, ni le Défaut, ni le vrai nom de ce que tu regardes."],
  ['La Rune Écrite', "Tu peux ajouter une ligne aux runes d'un être. Une seule. Elle devient vraie."]);

A('cle_silence', 'ruse+loyaute', 'secret', 'Clé de Silence',
  "Tu sais garder un secret, et ton âme en a fait une serrure. Ce que tu caches, personne ne le trouve.",
  { exige: 'flag:secret_col / flag:secret_nav', traits: { secret: 3, mensonge: 1 }, flags: { connait_chose: 2, soupcon_sunny: 1.5 } },
  ['Bouche Close', "Aucune Capacité ne peut t'arracher un secret que tu as décidé de garder."],
  ['Coffre d’Âme', "Tu peux cacher un petit objet dans ton âme, comme un Souvenir."],
  ['La Porte Scellée', "Tu fermes une porte d'un mot. Seul ce mot l'ouvrira."],
  ['Le Gardien des Secrets', "Tu peux effacer un souvenir précis dans l'esprit de quelqu'un qui le partage avec toi."],
  ['La Clé de Tout', "Tu verrouilles un lieu entier. Même un Suprême doit frapper pour entrer."],
  ['Le Silence Sacré', "Ce que tu enfermes est perdu pour le monde, jusqu'à ce que tu l'ouvres."]);

A('fresque_vivante', 'compassion+curiosite', 'secret', 'Fresque Vivante',
  "Les murs se souviennent, et maintenant, toi aussi. Tu vois ce que les lieux ont vu.",
  { exige: 'flag:secret_col / flag:secret_nav', traits: { secret: 1.5 }, flags: { legende: 1.5, journal_epave: 1.5, vu_crypte: 1 } },
  ['Trace du Passé', "En touchant un mur, tu vois quelques instants de ce qui s'est passé devant lui."],
  ['Témoins de Pierre', "Tu peux interroger un lieu sur un événement précis."],
  ['La Fresque', "Tu montres aux autres ce que tu vois du passé, comme une image peinte dans l'air."],
  ['La Mémoire des Ruines', "Tu fais revivre un lieu tel qu'il était, pour quelques minutes."],
  ['L’Histoire Rendue', "Une cité morte se souvient de son nom, et ses fantômes te disent tout."],
  ['Le Premier Jour', "Tu peux voir n'importe quel lieu tel qu'il était au début du monde."]);

A('marcheur_failles', 'curiosite+survie', 'secret', 'Marcheur des Failles',
  "Tu as trouvé le chemin que personne ne devait trouver. Depuis, les chemins cachés te trouvent.",
  { exige: 'flag:secret_col / flag:secret_nav / flag:tunnel & flag:vu_crypte', traits: { secret: 1 }, flags: { tunnel: 2, vu_crypte: 1.5, vu_cale: 1.5 } },
  ['Fissure', "Tu sais où un mur est assez fragile pour laisser passer un corps."],
  ['Le Chemin de Côté', "Tu trouves toujours un passage de service, un conduit ou une galerie."],
  ['Faille Ouverte', "Tu élargis une fissure assez pour passer, et elle se referme derrière toi."],
  ['Entre les Murs', "Tu marches dans l'épaisseur des murs comme dans un couloir."],
  ['Le Réseau', "Tous les passages cachés d'une ville te sont connus, et tu peux en créer de nouveaux."],
  ['Le Revers du Monde', "Tu peux passer derrière la réalité, et ressortir où tu veux."]);

/* ---------------------------------------------------------------------
   SACRIFICES
   --------------------------------------------------------------------- */
A('prix_sang', 'cruaute+ambition', 'sacrifice inquietant', 'Prix du Sang',
  "Quelqu'un est mort pour que tu passes. Le Sort a pris note du prix, et il t'en rend la monnaie.",
  { exige: SACRIFICE, traits: { sacrifice: 3 }, flags: { pacte_chose: 1, col_fin_offrande: 3, nav_fin_offrande: 3, mine_fin_dime: 3, vau_fin_offrande: 3, clo_fin_offrande: 3, nav_fin_pacte: 3, col_appat_fait: 1.5, nav_donne_capitaine: 1.5 } },
  ['Monnaie Rouge', "Le sang versé autour de toi te rend des forces, un peu."],
  ['Le Tribut', "Tu peux prendre la vigueur d'un allié consentant pour soigner tes blessures."],
  ['La Balance', "Chaque vie que tu sacrifies te donne une Capacité de plus pour une journée."],
  ['La Dette des Autres', "Tes ennemis paient pour toi : leurs blessures guérissent les tiennes."],
  ['Le Marché Rouge', "Tu peux échanger des vies contre de la puissance, à une échelle qui effraie les Clans."],
  ['Le Prix de Tout', "Tout a un prix, et tu peux tout payer. Avec le sang de qui tu veux."]);

A('choeur_abandonnes', 'compassion+cruaute', 'sacrifice inquietant', 'Chœur des Abandonnés',
  "Tu as laissé quelqu'un derrière. Il ne t'a pas laissé{|e}, lui. Sa voix t'accompagne, et elle te protège, à sa façon.",
  { exige: SACRIFICE, traits: { sacrifice: 1.5, morts: 1 } },
  ['Murmure Fantôme', "Une voix te prévient d'un danger, juste avant qu'il frappe."],
  ['Mains Froides', "Des mains invisibles retiennent tes ennemis une seconde de trop."],
  ['Le Chœur', "Les voix de ceux que tu as perdus hurlent avec toi, et les créatures reculent."],
  ['Les Rangs des Morts', "Ceux que tu as sacrifiés se tiennent entre toi et le coup qui devait te tuer."],
  ['La Procession', "Une foule de morts te suit, et ils se battent pour toi sans te pardonner."],
  ['Le Pardon', "Un jour, tu pourras les laisser partir. Ce jour-là, leur force restera en toi pour toujours."]);

A('autel_vivant', 'cruaute+loyaute', 'sacrifice', 'Autel Vivant',
  "Tu as compris la règle des Cauchemars : rien n'est donné. Ton âme est devenue un autel, et elle exige des offrandes.",
  { exige: SACRIFICE + ' / flag:offrande_promise', traits: { sacrifice: 2 }, flags: { offrande_promise: 2.5, fausse_offrande: 1 } },
  ['Offrande', "En brisant un objet de valeur, tu gagnes un regain de force."],
  ['Le Feu de l’Autel', "Ce que tu offres brûle d'une flamme pâle qui blesse les créatures."],
  ['Le Vœu Payé', "Tu offres une part de ta force à un allié, et elle lui revient doublée."],
  ['Le Grand Rite', "Un sacrifice consenti te donne une Capacité de rang supérieur pour une heure."],
  ['Le Temple', "Tu changes un lieu en sanctuaire où tes alliés guérissent et tes ennemis faiblissent."],
  ['L’Offrande Ultime', "Tu peux tout donner, y compris toi-même, pour qu'une seule chose arrive."]);

A('bouclier_chair', 'ruse+survie', 'sacrifice inquietant', 'Bouclier de Chair',
  "Tu as appris à mettre les autres entre toi et la mort. Ce n'est pas joli. Ça marche.",
  { exige: SACRIFICE + ' / flag:capitaine_appat', traits: { sacrifice: 2, allies: -0.5 }, flags: { capitaine_appat: 2.5 } },
  ['Écart', "Quand un coup te vise, tu sais vers qui le détourner."],
  ['Leurre', "Tu marques quelqu'un : les créatures le voient comme une proie plus appétissante que toi."],
  ['Mur Humain', "Les coups qui te visent frappent la personne la plus proche, si tu le veux."],
  ['Le Dernier Rang', "Tant qu'un autre être vivant est près de toi, tu ne peux pas recevoir le coup fatal."],
  ['Le Rempart des Autres', "Une armée entière peut mourir à ta place, sans savoir pourquoi."],
  ['Le Seul Debout', "Tout le monde peut tomber. Pas toi. Jamais toi. Le Sort le sait, et il t'en veut un peu."]);

A('cendre_offerte', 'courage+compassion', 'equipe', 'Cendre Offerte',
  "Tu as donné une part de toi pour qu'un autre vive. Cette part brûle encore, et elle éclaire.",
  { exige: 'flag:mira_sauvee / flag:bram_sauve / flag:gamin_sauve & flag:exploit', traits: { sacrifice: -3, allies: 1 }, flags: { mira_sauvee: 2.5, bram_sauve: 2.5, gamin_sauve: 1 } },
  ['Chaleur Donnée', "Tu peux réchauffer et calmer un blessé en lui donnant un peu de tes forces."],
  ['La Braise Partagée', "Tu transfères une de tes blessures sur toi depuis le corps d'un allié."],
  ['Feu de Veille', "Tant que tu veilles un groupe, aucun de ses membres ne meurt de ses blessures."],
  ['La Flamme Offerte', "Tu peux donner une de tes Capacités à un allié, le temps d'un combat."],
  ['Le Bûcher Doux', "Tu brûles pour les autres : une ville entière se relève quand tu t'effondres."],
  ['La Cendre Éternelle', "Ce que tu donnes ne se perd jamais. Il revient, plus fort, à ceux que tu aimes."]);

/* ---------------------------------------------------------------------
   TRAHISONS ET DOUBLES JEUX
   --------------------------------------------------------------------- */
A('lame_dos', 'ruse+cruaute', 'trahison inquietant', 'Lame dans le Dos',
  "La confiance des autres est une porte ouverte. Tu as appris à passer par là.",
  { exige: TRAHISON, traits: { trahison: 3, mensonge: 1 }, flags: { capitaine_appat: 1.5, offrande_promise: 1 } },
  ['Sourire Sincère', "On te croit, même quand on a des raisons de se méfier."],
  ['Coup Volé', "Un coup porté à quelqu'un qui te fait confiance frappe deux fois plus fort."],
  ['Le Couteau Caché', "Tu peux faire apparaître une lame d'âme dans ta main, invisible jusqu'au coup."],
  ['La Confiance Trahie', "Chaque trahison te rend une Capacité plus forte pendant un jour."],
  ['Le Baiser du Traître', "Ceux que tu as trahis ne peuvent plus te frapper : leur bras refuse."],
  ['L’Ami de Tous', "Le monde entier te fait confiance. C'est la plus belle arme qu'on t'ait jamais donnée."]);

A('visage_double', 'ruse+ambition', 'trahison', 'Visage Double',
  "Tu as dit oui en pensant non, et tout le monde t'a cru{|e}. Ton âme a gardé les deux visages.",
  { exige: TRAHISON, traits: { mensonge: 1.5 }, flags: { offrande_promise: 2, fausse_offrande: 2, connait_chose: 1 } },
  ['Deux Voix', "Tu peux dire une chose en laissant entendre son contraire à une seule personne."],
  ['Le Second Visage', "Tu changes d'apparence pour ressembler à quelqu'un que tu as bien observé."],
  ['Double Jeu', "Tu peux appartenir à deux camps à la fois sans qu'aucun ne te soupçonne."],
  ['Le Masque Parfait', "Tu prends la place de quelqu'un, avec sa voix et son ombre, pour une nuit."],
  ['Mille Visages', "Personne ne sait plus qui tu es vraiment. Parfois, toi non plus."],
  ['Le Visage du Sort', "Tu peux tromper le Sort lui-même sur ce que tu es."]);

A('pacte_fourchu', 'cruaute+ambition', 'trahison inquietant', 'Pacte Fourchu',
  "Tu as passé un marché avec ce qui ne devait pas parler. Depuis, chacune de tes promesses a deux pointes.",
  { exige: 'flag:pacte_chose / flag:connait_chose / ' + TRAHISON, traits: { trahison: 1, mensonge: 0.5 }, flags: { pacte_chose: 3, connait_chose: 1.5, marchande: 1, mine_pacte_hargast: 2.5, col_tibor_prix: 2.5, col_manivelle: 1.5, clo_complice_abbe: 2, vau_denonce_odile: 2, ev_mine_mouchard: 2.5, nav_propose_delia: 2 } },
  ['Clause Cachée', "Tu sens le piège dans une promesse, même quand il est bien caché."],
  ['Contrat d’Âme', "Un accord passé avec toi engage aussi l'âme de celui qui l'accepte."],
  ['La Seconde Pointe', "Quand on rompt un accord avec toi, la rupture le blesse au lieu de te blesser."],
  ['Le Marché Noir', "Tu peux négocier avec les Créatures du Cauchemar, et certaines t'écoutent."],
  ['Le Grand Contrat', "Tu lies un Clan, une ville ou une armée par un seul pacte."],
  ['Le Pacte du Monde', "Même les dieux morts ont signé quelque chose. Tu sais quoi, et tu peux le réclamer."]);

A('serment_retourne', 'ambition+loyaute', 'trahison', 'Serment Retourné',
  "Tu as juré fidélité, puis tu as choisi autre chose. Le Sort n'a pas puni la trahison. Il l'a retenue.",
  { exige: TRAHISON, traits: { trahison: 2, mensonge: 1.5, allies: 0.5 }, flags: { offrande_promise: 3, capitaine_enferme: 1.5 } },
  ['Allégeance Feinte', "Tu peux prêter un serment sans qu'il te lie."],
  ['Le Revers', "Une loyauté qu'on te porte peut être retournée contre celui qui l'a demandée."],
  ['Le Vassal Perdu', "Tu arraches un allié à son maître en lui parlant seul à seul."],
  ['La Couronne Tournée', "Ceux qui te suivent obéiraient à tes ordres contre leur propre Clan."],
  ['Le Grand Retournement', "Une armée change de camp quand tu passes dans ses rangs."],
  ['La Fidélité Libre', "Plus personne n'est lié par un serment qu'il ne veut pas tenir. Toi d'abord."]);

/* ---------------------------------------------------------------------
   ALLIANCES ET SOLITUDE
   --------------------------------------------------------------------- */
A('cordee', 'loyaute+survie', 'equipe', 'Cordée',
  "Vous avez survécu ensemble. Ton âme a gardé la corde qui vous reliait, et elle ne casse pas.",
  { traits: { allies: 1.5, seul: -2 }, flags: { mira_amie: 1.5, ami_bram: 1.5, partage_pain: 1 } },
  ['Nœud Tenu', "Tu sens si un allié proche glisse, tombe ou faiblit."],
  ['La Corde', "Un lien d'âme relie deux alliés : tant que l'un tient, l'autre ne tombe pas."],
  ['Premier de Cordée', "Les alliés qui marchent derrière toi ne se perdent jamais et ne fatiguent pas."],
  ['Le Nœud Vivant', "Toute ta troupe partage ses forces : la blessure d'un seul est portée par tous."],
  ['La Grande Cordée', "Une colonne entière traverse l'impossible tant que tu ouvres la marche."],
  ['Le Lien Sans Fin', "Ceux que tu as tenus une fois restent liés à toi, même par-delà la mort."]);

A('sang_partage', 'courage+loyaute', 'equipe', 'Sang Partagé',
  "Tu as saigné pour quelqu'un, et quelqu'un a saigné pour toi. Ce sang mêlé est devenu une force.",
  { traits: { allies: 1.5, sacrifice: -1 }, flags: { mira_amie: 2, ami_bram: 2, mira_sauvee: 1, bram_sauve: 1 } },
  ['Frères de Sang', "Tu peux sentir les blessures de l'allié avec qui tu as combattu le plus longtemps."],
  ['Coude à Coude', "Combattre au contact d'un allié rend vos coups plus rapides à tous les deux."],
  ['Le Sang Juré', "Une goutte de ton sang soigne un allié, une goutte du sien te rend des forces."],
  ['La Fratrie', "Tes compagnons d'armes partagent une de tes Capacités en permanence."],
  ['Le Sang du Clan', "Tu fondes une lignée d'âme : ceux qui te jurent fidélité deviennent plus forts."],
  ['Un Seul Sang', "Tant qu'un seul de tes frères d'armes vit, tu ne peux pas mourir."]);

A('capitaine_perdus', 'ambition+loyaute', 'equipe', 'Capitaine des Perdus',
  "Quand personne ne commandait, tu as pris la barre. Ceux qui n'avaient plus rien t'ont suivi{|e}.",
  { aff: { ambition: 0.6 }, cauchemar: 'nav', bonusCauchemar: 3, traits: { allies: 1 }, compteurs: { commande: 1.5 }, flags: { capitaine_enferme: 2.5, compte_equipage: 1.5, observe_garnison: 1, nav_commande: 4.5, col_choix_commande: 2.5, mine_chef_chant: 1.5, clo_espoir_novices: 1.5, nav_cap_phare: 1.5 } },
  ['Voix de Commandement', "Dans le chaos, ceux qui t'entendent font ce que tu dis, sans réfléchir."],
  ['L’Équipage', "Tu sens où se trouve chaque membre de ton groupe et ce qu'il fait."],
  ['La Barre', "Tu diriges un groupe comme un seul corps : leurs gestes suivent ta pensée."],
  ['Le Capitaine', "Ceux que tu commandes ne fuient pas, même devant un Titan."],
  ['La Flotte', "Des milliers de perdus deviennent une armée quand tu prends leur tête."],
  ['Le Port', "Partout où tu commandes devient un refuge. Les égarés y arrivent sans savoir comment."]);

A('banniere_humbles', 'compassion+ambition', 'equipe', 'Bannière des Humbles',
  "Tu n'as pas oublié d'où tu viens. Ceux d'en bas le sentent, et ils se lèvent quand tu passes.",
  { traits: { allies: 1 }, flags: { gamin_sauve: 2, partage_pain: 1.5, mousse_cache: 1 } },
  ['Regard d’en Bas', "Les gens sans pouvoir te font confiance plus vite que les autres."],
  ['La Voix du Peuple', "Ceux qui n'ont rien combattent avec une force qu'ils ne se connaissaient pas."],
  ['La Bannière Levée', "Un groupe de gens ordinaires tient tête à des Éveillés tant que tu restes avec eux."],
  ['La Révolte', "Une ville entière peut se soulever à ton appel."],
  ['Le Règne des Humbles', "Les plus faibles deviennent, près de toi, plus solides que les puissants."],
  ['La Bannière du Monde', "Tu portes l'espoir de ceux qui n'en ont jamais eu. Le Sort s'incline devant ce poids."]);

A('apprivoiseur', 'compassion+curiosite', 'equipe', 'Apprivoiseur',
  "Tu as tendu la main à une bête qui aurait pu te tuer. Elle ne l'a pas fait, et ton âme en est restée marquée.",
  { exige: 'flag:louveteau / flag:connait_chose', flags: { louveteau: 4, connait_chose: 1 } },
  ['Main Calme', "Une créature non intelligente hésite avant de t'attaquer si tu ne bouges pas."],
  ['Le Lien Sauvage', "Tu peux lier un Écho de plus que les autres."],
  ['La Bête Fidèle', "Tes Échos grandissent avec toi et apprennent de nouveaux gestes."],
  ['Le Dompteur', "Tu peux apprivoiser une Créature du Cauchemar vivante, si elle est plus faible que toi."],
  ['La Meute du Monde', "Les bêtes d'une région entière viennent quand tu les appelles."],
  ['L’Ami des Monstres', "Même un Titan peut te reconnaître comme l'un des siens."]);

A('ame_close', 'cruaute+survie', 'inquietant', 'Âme Close',
  "Tu n'as eu besoin de personne, et personne n'a eu besoin de toi. Ton âme s'est fermée comme un poing.",
  { traits: { seul: 3, allies: -1 } },
  ['Peau Dure', "Les Capacités qui touchent l'esprit glissent sur toi."],
  ['Le Poing Fermé', "Seul{|e}, tu te bats mieux. Avec d'autres, tu te bats comme tout le monde."],
  ['La Forteresse', "Ni la peur, ni le charme, ni la folie ne peuvent entrer en toi."],
  ['L’Île', "Tu peux couper ton âme du monde : rien ne t'atteint, mais tu ne peux rien atteindre."],
  ['Le Désert', "Autour de toi, les autres âmes se taisent. Les Capacités meurent dans le silence."],
  ['Seul{|e} au Monde', "Tu n'as besoin de rien ni de personne. Même le Sort ne trouve plus de prise sur toi."]);

A('colere_blanche', 'courage+cruaute', 'inquietant', 'Colère Blanche',
  "Ta colère ne brûle pas. Elle gèle. Plus tu as de raisons de haïr, plus ta main devient précise.",
  { aff: { survie: 0.3 }, traits: { ennemis: 1.5, morts: 1 }, flags: { odo_mort: 1.5, capitaine_jete: 1 } },
  ['Rancune', "Une créature qui t'a blessé{|e} est plus facile à toucher pour toi, jusqu'à sa mort."],
  ['Le Froid de la Haine', "Ta colère te rend insensible à la douleur pendant un combat."],
  ['La Liste', "Tu sens où se trouve chaque ennemi que tu as juré de tuer, tant qu'il vit."],
  ['La Colère Blanche', "Ta rage devient une lumière froide qui brûle tout ce qui t'a fait du mal."],
  ['La Vendetta', "Rien ne peut protéger celui que tu as condamné. Ni les murs, ni les armées, ni les dieux."],
  ['La Paix Après', "Ta dernière colère éteinte, tu deviens calme comme la neige. Et terrible comme elle."]);

A('veilleur_mourants', 'compassion+loyaute', 'equipe', 'Veilleur des Mourants',
  "Tu es resté{|e} avec ceux qui partaient, jusqu'au bout, quand d'autres détournaient les yeux. Les mourants te reconnaissent.",
  { traits: { morts: 1.5, allies: 0.5, sacrifice: -1 }, flags: { odo_nom: 1.5, odo_mort: 1, partage_pain: 1 } },
  ['Dernière Main', "Ta présence calme la douleur de ceux qui meurent, et ils te disent la vérité."],
  ['Le Seuil Retenu', "Tu peux retenir un mourant quelques minutes de plus, le temps d'un adieu ou d'un soin."],
  ['La Veillée', "Un allié qui tombe à côté de toi ne meurt pas tant que tu le tiens."],
  ['Le Retour', "Une fois par Cauchemar, tu peux ramener quelqu'un qui vient de mourir."],
  ['Le Gardien du Seuil', "La mort elle-même attend que tu aies fini de parler."],
  ['La Main sur la Porte', "Tu décides qui passe. Et ceux que tu retiens reviennent entiers."]);

A('mensonge_pieux', 'ruse+compassion', 'equipe', 'Mensonge Pieux',
  "Tu as menti pour protéger quelqu'un, et le mensonge a tenu. Ton âme a appris que la vérité n'est pas toujours un cadeau.",
  { traits: { mensonge: 1, allies: 1 }, flags: { mousse_cache: 2.5, fausse_offrande: 1, gamin_sauve: 1 } },
  ['Voix Douce', "Un mensonge dit pour calmer ou protéger est presque toujours cru."],
  ['Le Voile', "Tu caches un allié aux yeux d'une créature, tant que tu lui parles."],
  ['La Belle Histoire', "Tes mensonges rendent courage : ceux qui y croient se battent mieux."],
  ['Le Rêve Partagé', "Tu fais croire à tout un groupe qu'il est en sécurité, et cela le protège vraiment."],
  ['La Ville Rassurée', "Ton mensonge tient une ville entière debout pendant le pire."],
  ['La Vérité Douce', "Les mensonges que tu dis par amour finissent toujours par devenir vrais."]);

A('oeil_cyclone', 'courage+ruse', '', 'Œil du Cyclone',
  "Quand tout s'effondre autour de toi, tu deviens calme. Le Sort a fait de ce calme une arme.",
  { traits: { morts: 1, ennemis: 1 }, flags: { face_a_face: 1, defi_chose: 1, capitaine_enferme: 1 } },
  ['Sang-Froid', "Dans le danger, ton cœur ralentit et ta pensée devient claire."],
  ['Le Centre', "Les coups ralentissent quand ils approchent de toi."],
  ['La Tempête Immobile', "Tout bouge autour de toi, sauf toi. Tu vois chaque mouvement venir."],
  ['L’Œil', "Une zone de calme t'entoure, où tes alliés ne peuvent pas paniquer."],
  ['Le Cyclone', "Tu deviens le centre d'une tempête qui balaie tes ennemis."],
  ['Le Calme du Monde', "Même la fin du monde ne te fait pas trembler. Tu as déjà tout vu."]);

/* ---------------------------------------------------------------------
   PROPRES AU COL DES MILLE LAMES
   --------------------------------------------------------------------- */
A('gardien_col', 'courage+loyaute', 'equipe', 'Gardien du Col',
  "Tu as tenu les murs d'une forteresse qui n'existait pas. Ton âme est restée de garde.",
  { cauchemar: 'col', seulCauchemar: true, bonusCauchemar: 2, flags: { observe_garnison: 1.5, remarque: 1.5, mira_amie: 1 } },
  ['Le Créneau', "Derrière un mur, une barricade ou un rocher, tu ne peux presque pas être touché{|e}."],
  ['La Garde Montée', "Tu sens tout ce qui approche d'un lieu que tu as décidé de défendre."],
  ['Le Défilé', "Dans un passage étroit, aucun ennemi ne passe tant que tu tiens."],
  ['La Forteresse du Col', "Tu fais surgir des murs de pierre gelée pour fermer un passage."],
  ['Les Mille Lames', "Mille épées d'âme gardent la route que tu as choisie."],
  ['Le Col du Monde', "Tu peux fermer une frontière entière. Rien ne la franchit sans ta permission."]);

A('souffle_pale', 'cruaute+ambition', 'inquietant', 'Souffle du Seigneur Pâle',
  "Le froid du Seigneur Pâle est entré en toi au moment de sa mort. Il n'est pas reparti.",
  { cauchemar: 'col', seulCauchemar: true, bonusCauchemar: 4, traits: { exploit: 1.5, sacrifice: 1.5 }, flags: { offrande_promise: 1.5, col_fin_force: 2, col_fin_offrande: 3, col_hask_tue: 2, col_manivelle: 2, porte_ouverte: 2 } },
  ['Haleine de Givre', "Ton souffle gèle l'eau, la sueur et le sang sur quelques pas."],
  ['La Couronne Pâle', "Les créatures de glace te reconnaissent et hésitent à t'attaquer."],
  ['L’Hiver Obéissant', "Tu fais tomber la neige et monter le froid sur une colline entière."],
  ['Le Seigneur de l’Hiver', "Ceux que ton froid touche deviennent lents, puis immobiles, puis à toi."],
  ['L’Éternel Hiver', "Une région entière gèle à ton ordre, et ne dégèle qu'à ton ordre."],
  ['Le Trône de Givre', "Tu es devenu{|e} ce que tu as tué. Le Col t'attend toujours."]);

A('chaine_brisee', 'ruse+survie', '', 'Chaîne Brisée',
  "Tu as porté une chaîne dans ce Cauchemar. Tu en es sorti{|e}. Les chaînes ne tiennent plus sur toi.",
  { cauchemar: 'col', seulCauchemar: true, bonusCauchemar: 2, flags: { serrure: 2, couteau: 1.5, fuite_sentier: 1.5 } },
  ['Poignets Souples', "Aucun lien, aucune corde, aucune chaîne ne te tient plus de quelques secondes."],
  ['Le Crochet', "Les serrures simples s'ouvrent sous tes doigts."],
  ['Briser les Fers', "Tu libères d'un geste ceux qui sont enchaînés près de toi."],
  ['L’Évadé', "Aucune prison, aucune cage, aucun sort de capture ne peut te garder."],
  ['La Révolte des Fers', "Les esclaves d'une ville entière se réveillent libres quand tu passes."],
  ['Sans Chaînes', "Même le Sort ne peut plus t'enchaîner. Tu es libre, et c'est contagieux."]);

/* ---------------------------------------------------------------------
   PROPRES AU LAMENTATION
   --------------------------------------------------------------------- */
A('imitateur_abysses', 'ruse+curiosite', 'inquietant', 'Voix des Abysses',
  "La chose sous la coque imitait les voix des morts. Tu l'as écoutée trop longtemps. Maintenant, tu sais faire pareil.",
  { cauchemar: 'nav', seulCauchemar: true, bonusCauchemar: 1, flags: { connait_chose: 1, fausse_offrande: 1.5 } },
  ['Voix Volée', "Tu peux imiter parfaitement une voix que tu as entendue une fois."],
  ['L’Appel', "Tu attires une créature en imitant le cri d'une proie ou d'un congénère."],
  ['Chant des Profondeurs', "Ta voix trouble l'esprit de ceux qui l'écoutent, comme le chant sous la coque."],
  ['La Voix des Morts', "Tu parles avec la voix de ceux qui sont morts, et les vivants t'obéissent."],
  ['Le Chœur Noyé', "Mille voix sortent de ta gorge, et une armée entière perd le nord."],
  ['La Dernière Voix', "Tu peux prononcer un mot avec la voix du Sort. Une seule fois, et il sera entendu."]);

A('ancre_noire', 'courage+survie', '', 'Ancre Noire',
  "Quand la mer a voulu t'emporter, quelque chose en toi a refusé. Ce refus est devenu une ancre.",
  { cauchemar: 'nav', seulCauchemar: true, bonusCauchemar: 2, flags: { defi_chose: 2, harpon: 1, rumeurs: -0.5 } },
  ['Pied Marin', "Ni le vent, ni les vagues, ni le choc d'un coup ne te font perdre l'équilibre."],
  ['Le Poids', "Tu peux devenir aussi lourd{|e} qu'une ancre pendant quelques secondes."],
  ['Le Mouillage', "Tu fixes un objet ou une créature sur place, comme cloué au fond."],
  ['L’Ancre d’Âme', "Aucune force, aucune Capacité ne peut te déplacer contre ta volonté."],
  ['Le Port Immobile', "Tu peux arrêter un navire, une charge ou une avalanche avec ton corps."],
  ['L’Ancre du Monde', "Tant que tu tiens, le monde ne dérive pas."]);

A('vigie', 'loyaute+curiosite', 'equipe', 'Vigie du Lamentation',
  "Tu as compté les marins un par un, chaque matin, pour savoir lesquels la brume avait pris. Tu comptes encore.",
  { cauchemar: 'nav', seulCauchemar: true, bonusCauchemar: 2, flags: { compte_equipage: 2.5, rumeurs: 1, delia_question: 1 } },
  ['Le Compte', "Tu sais toujours combien de personnes t'entourent, même dans le noir."],
  ['Œil de Vigie', "Tu vois loin dans la brume, la fumée ou la nuit."],
  ['L’Alerte', "Tu sens un danger arriver sur ton groupe avant qu'il soit visible."],
  ['Le Nid de Pie', "Ta vue s'élève : tu vois le champ de bataille d'en haut, comme sur une carte."],
  ['La Vigie du Monde', "Rien de ce qui menace les tiens ne t'échappe, à des lieues à la ronde."],
  ['L’Œil Ouvert', "Tu ne fermes plus jamais les yeux. Et rien ne disparaît plus sans que tu le saches."]);

/* ---------------------------------------------------------------------
   PROPRES À LA QUARANTAINE DE VAUDRENNE (Cauchemar écrit au point 5)
   --------------------------------------------------------------------- */
A('fossoyeur', 'compassion+survie', '', 'Fossoyeur des Pluies',
  "Tu as enterré les morts de Vaudrenne sous la pluie, un par un. Ils t'en sont reconnaissants, à leur façon.",
  { cauchemar: 'vaudrenne', seulCauchemar: true, bonusCauchemar: 2, flags: { vau_parle_morte: 2, vau_croix_margot: 1.5, vau_apprend_clou: 1.5, vau_veille_ancel: 1, vau_fin_repos: 1.5, vau_fin_ancel: 1.5 } },
  ['Terre Meuble', "Tu creuses vite, et la terre s'ouvre sous tes mains comme si elle voulait t'aider."],
  ['Le Repos', "Un mort que tu enterres ne se relève pas, quelle que soit la malédiction."],
  ['Les Morts Reconnaissants', "Les morts que tu as enterrés te préviennent quand le danger approche."],
  ['Le Cimetière', "Tu changes un lieu en terre consacrée, où les Créatures mortes-vivantes s'effondrent."],
  ['Le Grand Repos', "Une région entière de morts agités retrouve le silence à ton passage."],
  ['La Dernière Pelletée', "Tu peux enterrer n'importe quoi. Même une malédiction. Même un dieu."]);

A('peste_grise', 'cruaute+curiosite', 'inquietant', 'Peste Grise',
  "La maladie de Vaudrenne t'a touché{|e}, et elle n'est pas repartie. Elle dort en toi, et elle t'obéit.",
  { cauchemar: 'vaudrenne', seulCauchemar: true, bonusCauchemar: 2, flags: { vau_grise_bras: 2.5, vau_chaux_femme: 1.5, ev_vau_filament: 1.5, vau_endurci: 1.5, vau_fin_feu: 1, vau_fin_offrande: 1.5 } },
  ['Teint Gris', "Les maladies et les poisons ordinaires n'ont plus de prise sur toi."],
  ['La Contagion', "Une créature que tu blesses s'affaiblit lentement, comme rongée de l'intérieur."],
  ['Le Nuage Gris', "Tu exhales une brume grise qui fait tousser et faiblir les vivants."],
  ['L’Épidémie', "Ta maladie passe d'une créature à l'autre, et ne touche jamais les tiens."],
  ['La Quarantaine', "Une ville entière tombe malade à ton ordre, et guérit à ton ordre."],
  ['La Peste du Monde', "Tu portes la fin de toute chose vivante. Tu choisis à qui la donner."]);

A('cordon', 'loyaute+cruaute', '', 'Gardien du Cordon',
  "À Vaudrenne, tu as tenu la ligne entre les sains et les malades. Tu sais tracer des frontières que rien ne franchit.",
  { cauchemar: 'vaudrenne', seulCauchemar: true, bonusCauchemar: 2, flags: { cordon_tenu: 2, vau_torche: 2, vau_feu_allume: 1.5, vau_travail_corps: 1, vau_denonce_brunel: 1, vau_fin_aube: 1 } },
  ['La Ligne', "Tu traces une ligne au sol : ceux qui la franchissent te sont signalés."],
  ['Le Barrage', "Une ligne que tu traces devient un mur invisible pour les créatures faibles."],
  ['Le Cordon', "Tu fermes un quartier entier : personne n'entre et personne ne sort."],
  ['La Frontière Vivante', "Les créatures qui franchissent ta ligne sont blessées en la passant."],
  ['La Grande Quarantaine', "Tu isoles une ville, une région, un Domaine. Rien ne passe."],
  ['La Limite', "Tu peux tracer une ligne que même la mort ne franchit pas."]);

/* ---------------------------------------------------------------------
   PROPRES AU MONASTÈRE DES CLOCHES MUETTES (Cauchemar écrit au point 5)
   --------------------------------------------------------------------- */
A('sonneur_silence', 'ruse+loyaute', '', 'Sonneur du Silence',
  "Les cloches du monastère ne sonnaient plus. Tu as appris à faire sonner leur silence.",
  { cauchemar: 'cloches', seulCauchemar: true, bonusCauchemar: 2, flags: { clo_signes: 1.5, clo_cercle_tenu: 2, clo_leurre_cloche: 1.5, clo_voeu_accepte: 1, clo_fin_retour: 1, clo_laine: 1 } },
  ['Pas Muet', "Tu peux étouffer tous les sons autour de toi pendant quelques instants."],
  ['La Note Absente', "Un coup de ton silence fait perdre l'équilibre à ceux qui l'entendent."],
  ['La Cloche Muette', "Tu fais tomber un silence où aucune Capacité vocale ne fonctionne."],
  ['Le Glas', "Ton silence annonce une mort, et elle arrive."],
  ['Le Monastère', "Tu poses sur une région un silence qui apaise les esprits et désarme les sorts."],
  ['Le Silence Premier', "Tu fais taire le monde. Même le Sort se tait, pour t'écouter."]);

A('pas_vide', 'courage+survie', '', 'Pas du Vide',
  "Tu as marché sur le bord de la falaise jusqu'à ne plus avoir peur. Le vide t'a pris{|e} pour l'un des siens.",
  { cauchemar: 'cloches', seulCauchemar: true, bonusCauchemar: 2, flags: { clo_monte_mur: 2.5, clo_grotte_vue: 1.5, ev_clo_bord: 1.5, clo_suit_tome: 1, battant_mere: 1, clo_fin_sonne: 1 } },
  ['Sans Vertige', "La hauteur ne te fait plus rien, et tu ne perds jamais l'équilibre."],
  ['Le Pas Léger', "Tu peux marcher quelques pas sur rien, au-dessus du vide."],
  ['La Chute Douce', "Tu tombes de n'importe quelle hauteur sans te blesser."],
  ['Le Chemin d’Air', "Tu marches sur le vide aussi longtemps que tu ne regardes pas en bas."],
  ['Le Ciel Ouvert', "Tu traces des chemins dans le ciel pour ceux qui te suivent."],
  ['Le Vide Ami', "Le vide te porte où tu veux. Tu n'as plus besoin du sol."]);

A('priere_inversee', 'cruaute+curiosite', 'inquietant', 'Prière Inversée',
  "Tu as prié dans un temple vide, et quelque chose a répondu. Ce n'était pas un dieu.",
  { cauchemar: 'cloches', seulCauchemar: true, bonusCauchemar: 3, aff: { ambition: 0.5 }, flags: { clo_successeur: 2.5, clo_propose_nom: 2, clo_nom_donne: 2, chant_wulfran: 1.5, clo_fin_offrande: 2, ev_clo_repond_puits: 2, ev_clo_voix_puits: 1.5 } },
  ['Murmure Exaucé', "Une petite chose que tu demandes à voix basse arrive, au prix d'une autre."],
  ['La Réponse', "Quand tu poses une question au vide, il te donne un indice."],
  ['Le Vœu Retourné', "Les prières de tes ennemis se retournent contre eux."],
  ['L’Autel Creux', "Tu fais un vœu par jour. Il s'accomplit toujours, jamais comme tu l'imaginais."],
  ['Le Dieu Absent', "Tu parles à la place d'un dieu mort, et ses fidèles t'écoutent."],
  ['La Prière Dernière', "Quelque chose, au fond du monde, t'écoute toujours. Tu sais enfin quoi."]);

/* ---------------------------------------------------------------------
   PROPRES À LA MINE DES CHANTEURS (Cauchemar écrit au point 5)
   --------------------------------------------------------------------- */
A('gardien_sel', 'compassion+cruaute', '', 'Gardien du Sel',
  "Le sel brûle les plaies et garde les morts. Dans la mine, tu as appris qu'il pouvait faire les deux à la fois.",
  { cauchemar: 'mine', seulCauchemar: true, bonusCauchemar: 2, flags: { mine_couvre_vieille: 1.5, mine_partage_eau: 1.5, ev_mine_homme_sauve: 1.5, mine_traverse_figes: 2, mine_fin_source: 1.5, mine_dernier_corniche: 1 } },
  ['Sel sur la Plaie', "Tu refermes une blessure en la brûlant de sel. Ça fait hurler. Ça sauve."],
  ['La Croûte', "Une couche de sel durcit sur ta peau et arrête les coups légers."],
  ['La Statue de Sel', "Une créature que tu touches longtemps se fige, couverte de cristaux."],
  ['Le Gisement', "Tu fais jaillir des murs et des lames de sel de la roche."],
  ['La Mer Asséchée', "Une région entière se couvre de sel blanc, où rien d'hostile ne pousse."],
  ['Le Sel du Monde', "Tu préserves ce que tu veux, pour toujours. Le reste, tu le brûles."]);

A('chanteur_galeries', 'courage+loyaute', 'equipe', 'Chanteur des Galeries',
  "Dans le noir de la mine, les esclaves chantaient pour savoir qui vivait encore. Tu as chanté avec eux.",
  { cauchemar: 'mine', seulCauchemar: true, bonusCauchemar: 3, flags: { mine_chante_eboulement: 2, mine_apprend_chant: 2, mine_chant_vague: 2, mine_chef_chant: 1.5, mine_descend_tous: 1.5, ev_mine_mathurin_chant: 1.5, mine_fin_chant: 1.5 } },
  ['L’Appel des Vivants', "Ton chant te dit où sont tes alliés dans le noir."],
  ['Le Refrain', "Tes alliés qui t'entendent chanter ne perdent pas courage."],
  ['L’Écho des Galeries', "Ton chant révèle la forme d'un lieu, comme une carte sonore."],
  ['Le Chœur du Fond', "Tant que tu chantes, aucun des tiens ne peut être possédé ni ensorcelé."],
  ['Le Chant des Mines', "Des milliers de voix reprennent ton chant, et la terre elle-même t'obéit."],
  ['La Voix dans le Noir', "Ta voix trouve ceux qui sont perdus, où qu'ils soient. Et elle les ramène."]);

A('coeur_roche', 'ambition+survie', '', 'Cœur de Roche',
  "Tu as creusé, et creusé encore, quand les autres tombaient. La roche a fini par te respecter.",
  { cauchemar: 'mine', seulCauchemar: true, bonusCauchemar: 2, flags: { mine_monte_cheminee: 2, mine_creuse_jour: 2, mine_poutres: 1.5, mine_vers_poutres: 1.5, mine_fin_effondrement: 1.5, mine_fin_jour: 1 } },
  ['Mains de Pic', "Tu creuses la roche tendre à mains nues."],
  ['Le Souffle Court', "Tu peux tenir longtemps sans air, dans la poussière ou sous terre."],
  ['L’Éboulement', "Tu fais s'effondrer un tunnel, un plafond ou un mur, au moment choisi."],
  ['Le Filon', "Tu sens les éclats d'âme et les Souvenirs enfouis dans la terre."],
  ['Le Seigneur des Profondeurs', "Tu ouvres des galeries dans une montagne entière."],
  ['Le Cœur de la Terre', "La terre t'appartient. Tu peux l'ouvrir sous les pieds de n'importe qui."]);

export default L;
