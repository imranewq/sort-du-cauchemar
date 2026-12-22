# Avancement

## Chiffres actuels

Chiffres tirés de `npm run valider`.

| | Actuel | Objectif |
|---|---|---|
| Scènes écrites | 981 (Prologue, Actes I à VIII, Épilogue et les 12 Cauchemars écrits, tous en version longue) | environ 1 200 à 1 300, en version longue |
| Cauchemars | 12 (5 premiers, 3 deuxièmes, 2 troisièmes, 1 quatrième, 1 cinquième) | 15 |
| Fins (définitives) | 38 (dont 22 d'Épilogue, 5 de Premier Cauchemar, 3 de Deuxième, 2 de Troisième, 1 de Quatrième et 1 de Cinquième) | environ 50 |
| Jalons | 4 | — |
| Aspects | 102 (tous obtenables) | environ 100 |
| Défauts | 31 (tous obtenables) | environ 30 |
| Événements tirés au hasard | 184 (22 réserves) | au moins 150 |
| Longueur d'une partie terminée | moyenne 96 scènes, max 264 (70 % des parties au hasard finissent par une mort) ; Premier Cauchemar 27 à 33 scènes, Acte II 24, Acte III 31, Acte IV 24, Acte V 33, Acte VI 32, Acte VII 31, Acte VIII 29 avant l'Épilogue (événements compris) | 150 à 250 |

## Étape 1 : terminée

- Projet Vite avec les dossiers `histoire/`, `donnees/`, `src/moteur/`, `src/ui/`, `src/audio/`, `outils/`, `tests/`.
- Histoire du prototype recopiée dans des fichiers `.txt`, avec ces corrections :
  - `test … / flag ami_bram` : le `:` manquait, donc la condition était toujours fausse.
  - Les effets écrits après `test` ne s'appliquent plus qu'en cas de réussite. C'était la cause de `duel_gagne` posé après une défaite. Des flags de réussite ont aussi été déplacés (`porte_fermee`, `oeil_creve`, `miroir_accepte`, `pistolet`…).
  - Le journal coupait les titres qui contiennent un accord `{|e}`.
  - Les 4 « fins » de l'Acte III qui continuent l'histoire sont devenues des **jalons**.
  - « Changing Star » est devenu « Étoile Changeante » partout.
- Le langage a été étendu : saut de page `---`, `@special fin | jalon | fin_acte N`, conditions `rangmin:` et `nature:`. Il est documenté dans `docs/DSL.md`.
- Moteur pur, sans DOM, utilisé à la fois par le jeu et par les outils (`src/moteur/`).
- Interface reprise du prototype et adaptée au téléphone :
  - barre d'icônes en bas, grands boutons, défilement automatique vers les choix ;
  - scènes sur plusieurs pages, avec un bouton « Suite » ;
  - 3 thèmes, vitesse du texte, taille du texte, volumes séparés pour la musique et les effets ;
  - écran des crédits.
- Sauvegardes : automatique, 5 emplacements, export et import `.json` (les exports du prototype sont acceptés). Les fins découvertes sont gardées entre les parties.
- Sons générés : ambiance par lieu, choix, page, mort, Aspect, montée de rang, fin.
- PWA : manifest, service worker et fonctionnement hors ligne (vite-plugin-pwa), icônes.
- `npm run valider` :
  - vérifie la structure : cibles, réserves, lieux, jetons, effets, conditions et flags ;
  - vérifie l'accessibilité et l'absence d'impasse ;
  - simule 20 000 parties ;
  - fait une recherche ciblée de chaque fin et de chaque Aspect ;
  - contrôle la règle de cohérence des choix.
- Tests Playwright : une partie complète sur PC et une sur téléphone, plus la sauvegarde et le rechargement. Les deux échouent s'il y a la moindre erreur JavaScript.
- Déploiement automatique sur GitHub Pages (`.github/workflows/pages.yml`).

## Ce que montre la simulation (à corriger aux étapes suivantes)

- **Défauts** : corrigé à l'étape 2 (voir plus bas).
- **Aspects** : corrigé à l'étape 2 (attribution par score).
- **Fins** : « Le Seigneur du Château Lumineux » représente 31 % des fins atteintes au hasard, car c'est une fin très précoce. « Celui qui a Brisé le Sort » n'est atteinte que par une recherche ciblée, ce qui est voulu pour une fin secrète.
- **Morts** : 59 % des parties jouées au hasard finissent par une mort (avec reprise, le joueur continue). Le ton voulu est plus brutal, donc c'est cohérent.
- 13 avertissements de cohérence (deux choix posent le même flag raconté) sont à reprendre lors des réécritures.

## Étape 2 : terminée

Ordre de travail conseillé. Pousser après chaque point.

1. [x] **Attribution de l'Aspect par score** (`src/moteur/aspect.js`).
   - Chaque Aspect a un champ `poids` : `aff` (les 2 affinités de la paire valent 1 par défaut, une 3e affinité départage la paire), `flags`, `compteurs`, `traits` (`allies`, `seul`, `ennemis`, `morts`, `exploit`, `secret`, `sacrifice`, `trahison`, `mensonge`, `souvenirs`, plafonnés à 3), `cauchemar` (+3 par défaut, ou `bonusCauchemar`), `seulCauchemar` et `exige` (condition du langage des scènes).
   - On prend le meilleur score, avec un tirage entre les Aspects à 5 % du meilleur.
   - La nature (ordinaire, rare, divin) dépend toujours des exploits, des secrets (`secret_*`) et des sacrifices.
   - Le validateur mesure les styles de jeu (un style par ton) : deux parties de styles différents donnent le même Aspect dans **0,5 %** des cas (19,5 % pour deux parties du même style). Avertissement au-delà de 10 %.
   - Répartition au hasard : 50 Aspects sur 56 obtenus en 2 000 parties, les 56 par recherche ciblée. Les plus rares (bouclier, masque, héraut : 0,1 %) seront rééquilibrés avec les nouveaux Aspects.
2. [x] **Environ 100 Aspects** : 46 nouveaux dans `donnees/aspects/nouveaux.js`, soit 102 au total.
   - Exploits (6, `exige: flag:exploit`), secrets (6, `secret_*`), sacrifices (5), trahisons (4), alliances et solitude (10), et 3 Aspects propres à chacun des 5 Premiers Cauchemars (`seulCauchemar`).
   - Nouvelles étiquettes : `exploit`, `secret`, `sacrifice`, `trahison`.
   - Chaque paire d'affinités a de 3 à 6 Aspects.
   - Les 9 Aspects de Vaudrenne, des Cloches et de la Mine sont « en attente » : le validateur ne les cherche pas tant que leur Cauchemar n'est pas écrit. Au point 5, leur ajouter des `flags` propres au Cauchemar.
   - Le validateur contrôle aussi les poids : affinités, traits, conditions `exige`, flags jamais posés.
   - Styles : 0,4 % de même Aspect entre deux styles différents, 14,4 % entre deux parties du même style. Tous les Aspects obtenables sont trouvés par la recherche ciblée.
3. [x] **Environ 30 Défauts** : 19 nouveaux dans `donnees/defauts/nouveaux.js`, soit 31 au total.
   - Le Défaut est attribué par score, comme l'Aspect (`scoreDefaut` dans `src/moteur/aspect.js`) : affinité trop basse (`bas`) ou trop haute (`haut`) par rapport à la moyenne, traits, flags, compteurs, étiquettes de l'Aspect reçu (`atags`), Cauchemar traversé, condition `exige`.
   - Compteurs prévus pour les réécritures : `peur`, `solitude`, `cruaute`, `trahison`, `sacrifice` (en plus de `mensonge`).
   - « Dette de Sang » passe de 66 % à 6 % des parties au hasard. Aucun Défaut ne dépasse 10 % (avertissement au-delà de 20 %). Les 31 sont trouvés par la recherche ciblée.
   - Corrigé au passage : les accords `{|e}` dans les noms de capacités et dans les Défauts n'étaient pas appliqués dans le panneau et le bilan.
4. [x] **Prologue réécrit** en version longue (`histoire/prologue.txt`, réserve `histoire/evenements/ev_prologue.txt`).
   - Par partie : début d'origine, suite d'origine, 2 événements, la voix, une branche (police, cachette, adieu, archives), le poste, Sunny, le transfert, le Centre, l'image, le tirage : 12 à 15 scènes.
   - Réserve `prologue` : 9 événements, dont 3 combats (la brèche, la salle d'armes du Clan, la revanche de Dax). Combat aussi sur la branche « cachette » (la chose de l'immeuble).
   - Blessures du Prologue (griffures, morsure, côtes, main foulée) : elles bloquent certains choix, puis sont soignées au Centre (flag `cicatrice`).
   - L'image avant le sommeil (5 images) oriente le tirage : `p_sombrer` garde 2 ou 3 Cauchemars selon l'image, l'origine et les affinités. `vau_01`, `clo_01` et `mine_01` sont en attente.
4 bis. [x] **Les Aspects et les Défauts comptent dans les choix** (demande de l'utilisateur).
   - Décisions : blessures nommées (sans jauge) ; familles d'Aspects + textes propres aux boss ; Défauts qui bloquent des choix (affichés grisés avec la raison) ou coûtent ; icônes discrètes ⚔ ✦ ⛓ 🩸.
   - Moteur : `@combat`, `bloque cond :: raison`, effets `blessure` et `guerit`, conditions `famille:`, `defaut:`, `dtag:`, `blessure:`. Familles dans `donnees/aspects/familles.js`, entraves dans `donnees/defauts/entraves.js`.
   - Validateur : chaque combat doit pouvoir blesser ou tuer et, après le Premier Cauchemar, proposer un choix d'Aspect. Statistiques : choix d'Aspect par partie, parties où le Défaut a bloqué un choix, usage de chaque famille et entrave.
   - Règles automatiques des Défauts (`src/moteur/defauts.js`) : un choix marqué `compte mensonge+1`, `meurtre`, `epargne`, `affront`, `recul`, `cruaute` ou `commande` est bloqué ou coûte selon le Défaut (Visage de Verre bloque les mensonges, Langue Liée les fait payer d'une blessure, Cœur de Lièvre empêche d'affronter plus fort, Soif de Rang empêche de reculer, Rire Rouge empêche d'épargner, Lien de Sang blesse quand on tue…). Une ligne rouge ⛓ en tête de la scène suivante dit ce que le Défaut a coûté.
   - [x] Passe sur les actes II à VIII existants : 14 scènes de combat (`@combat`) avec choix d'Aspect par famille, blessures qui pèsent sur les combats suivants (le flanc percé par le Centurion empêche la charge contre Harus…), marqueurs de Défaut ; entraves explicites (discrétion, eau, froid, faim, Portes, gens ordinaires, confiance, seul, fuite, runes, sommeil, soins).
   - Résultat de la simulation : 6 choix d'Aspect par partie en moyenne (jusqu'à 14) ; le Défaut bloque au moins un choix dans 35 % des parties ; une blessure en bloque un dans 23 %.
   - [ ] À faire dans chaque réécriture : chaque grand combat a ses choix par famille, au moins un choix qui blesse et un qui tue ; chaque Cauchemar utilise au moins 3 entraves différentes.
5. [x] **5 Premiers Cauchemars** en version longue en version longue, de 28 à 35 scènes par partie chacun, avec leur réserve d'événements, leurs morts, au moins un secret (nature rare ou divine) et **une fin définitive** (le héros reste dans le Cauchemar) :
   - [x] **Col des Mille Lames** réécrit en version longue (`1_col.txt`, réserve `ev_col.txt` de 11 événements) : 4 jours jusqu'à la Nuit la Plus Longue, environ 28 scènes par partie (18 scènes du Cauchemar et 10 événements). Nouveaux : la deuxième nuit des Gelés sur les remparts, le troisième jour (le rite de Vael qu'on peut convaincre en lisant la fresque, le complot de Tibor, le Sentier et la louve, la forge de Hask), la nuit où le Seigneur Pâle marche sur les remparts, le dernier matin. Issues gardées et réécrites (Lame Funéraire = `secret_col`, serment des chaînes, offrande, force, aube) et fin définitive « La Couronne de Givre ».
   - [x] **Lamentation** réécrit en version longue (`1_lamentation.txt`, réserve `ev_nav.txt` de 11 événements) : 4 nuits, environ 28 scènes par partie. Nouveaux : la nuit des visages dans l'eau, le calme plat (la poudre avec Kerr, la première faute racontée par Bram, les harpons de baleinier de Delia, le phare), le bras de la Chose, le dernier matin. Issues : Harpon de Nacre, harpons de baleinier, soute à poudre, la réponse (rendre son nom à la fille noyée = `secret_nav`), le silence, l'offrande, le pacte, et la fin définitive « La Dernière Traversée ».
   - [x] **Quarantaine de Vaudrenne** (`1_vaudrenne.txt`, réserve `ev_vaudrenne.txt`) : écrit. 27 à 32 scènes par partie (médiane 28, environ 7 900 mots), 4 jours, 11 événements, 7 morts, 6 issues (le nom d'Aubin rendu = secret `secret_vau` ; le feu ; le clou ; Ancel prend sa place ; l'offrande d'Odile ; l'aube et la ville brûlée) et la fin définitive « Le Dernier Fossoyeur ». Combats : le premier Muet, les Tanneries, la poterne, l'ossuaire, le Gisant ; blessures qui pèsent ensuite (morsure qui devient bras gris, carreau, eau dans les poumons…). Les 3 Aspects de Vaudrenne ont leurs flags.
   - [x] **Monastère des Cloches Muettes** (`1_cloches.txt`, réserve `ev_cloches.txt`) : écrit. 26 à 30 scènes par partie (médiane 28, environ 7 200 mots), 4 jours, 12 événements (dont un combat), morts, 6 issues (le retour de la voix de Wulfran = secret `secret_clo` ; la cloche qui détruit l'Écoutant ; Tomé qui sonne ; les poings contre le bronze ; l'offrande d'un novice) et la fin définitive « Le Vœu ». L'Écoutant emporte ceux qui parlent la nuit ; blessures qui servent (la voix à moitié volée protège d'un cri, mais empêche de chanter). « Prière Inversée » passe en paire cruauté + curiosité.
   - [x] **Mine des Chanteurs** (`1_mine.txt`, réserve `ev_mine.txt`) : écrit. 26 à 30 scènes par partie (médiane 28, environ 7 000 mots), 4 postes, 12 événements (dont une bagarre pour l'eau), 4 morts, 6 issues (la source rendue à la mer morte = secret `secret_mine` ; l'effondrement de la Grande Taille ; le cœur brisé ; le chant ; la dernière Dîme ; la fuite seul ou seule au jour) et la fin définitive « Le Pilier de Sel ». Les Figés, la Dîme, la révolte du Trou, la saumure qui boit l'eau des corps.
   - Les 5 Premiers Cauchemars sont dans le tirage (15 à 19 % chacun au hasard).
   - Corrigé au passage : accords mal formés (« fier{|ère} », « dangereux{|se} »…), y compris dans le texte du prototype ; le validateur les détecte désormais.
6. [x] **Acte I** réécrit en version longue : `a1_aspect` (le décor qui s'arrête, propre à chaque Cauchemar, le verdict du Sort selon les exploits, secrets, sacrifices, mensonges et trahisons, la nature, le Défaut et ce qu'il annonce, et une réaction du joueur) et `a1_reveil` (le corps qui se souvient du Cauchemar, les compagnons laissés là-bas, les blessures, Ilse, Sunny). Lieux et ambiances ajoutés : réécrire `a1_aspect` et `a1_reveil` pour les 5 Cauchemars, ajouter les lieux dans `donnees/lieux.js` et les ambiances dans `src/ui/ambiance.js` si besoin.
7. [x] `npm run valider` (aucune erreur, sur plusieurs graines) et `npm run test:e2e` (6 tests) passent.
8. [x] **Équilibrage de l'attribution** :
   - les affinités sont normalisées dans le score (la plus haute vaut 18, voir `ECHELLE` dans `src/moteur/aspect.js`), pour que les flags et les traits gardent leur poids quand la partie s'allonge ;
   - la recherche ciblée du validateur choisit l'image avant le sommeil qui mène au bon Cauchemar, vise un Aspect porteur de l'étiquette pour les Défauts liés à l'Aspect, et insiste jusqu'à 12 000 essais pour les Aspects rares ;
   - styles : 0,5 % de même Aspect entre deux styles différents ; aucun Défaut au-dessus de 18 % des parties au hasard.

## Étape 3 : terminée (Actes II, III et IV)

**Demande de l'utilisateur (2 décembre)** : une version jouable en version longue au plus vite. Fait : le Prologue, l'Acte I, les 5 Premiers Cauchemars et les Actes II, III et IV sont en version longue (jusqu'à l'appel du Deuxième Cauchemar). Les Actes V à VIII et les Cauchemars 2 à 5 restent en texte du prototype (ils fonctionnent).

### 3.1 Acte II : l'Académie de l'Éveil (`histoire/acte2_academie.txt`, réserve `histoire/evenements/ev_aca.txt`) : terminé
- [x] Réécrit en version longue sur 4 semaines : 24 scènes par partie (18 du fichier et 6 événements tirés en trois fois), environ 11 700 mots.
  - Semaine 1 : Varga (5 réponses, dont 3 mensonges marqués `compte mensonge+1`), le convoi, la cour (Rhyse humilie Sunny), la cantine et ses 4 tables, **l'examen de Hesse** où le Défaut se montre pour la première fois (un paragraphe par entrave), avec contrecoup possible (`blessure contrecoup`).
  - Semaine 2 : les cours de Garrow, chacun avec son épreuve : le duel contre Rhyse (combat, 8 choix dont 4 par famille, abandon marqué `recul`), la Fosse (combat contre un Fouisseur Gris, morsures, mort possible, nom peint sur le mur de l'escalier), les archives (la bande du Dormeur 4471). Puis Nephis la nuit.
  - Semaine 3 : **la Porte** qui s'ouvre sur le terrain d'exercice (combat contre un Hurleur Gris, Bête Éveillée) : 10 choix (5 par famille, appât, recul), Ilse sauvée ou tuée, Garrow peut perdre un bras, mort possible ; puis les draps blancs, et Varga qui emmène les « écartés » (le mensonge sur le Défaut peut sauver).
  - Semaine 4 : la cohorte (soins des blessures de l'acte, entraves `seul`), la vision de Cassie, le discours de Garrow et le solstice.
- [x] Réserve `aca` : 12 événements (vol, lettre, Garrow, radio, Lior, **les douches** (combat), le toit (Pell, mort possible), l'émissaire de Valor, les affaires des morts, Varga qui sait (si on a menti), l'ombre de Sunny, le professeur Iven).
- [x] Flags gardés : `capa_maitrisee` (examen ou duel), `cohorte_*`, `savoir_rivage`, `soupcon_sunny`, `promesse_maison`. Nouveau, pour l'Acte III : `savoir_chateau`, `ilse_morte` / `ilse_sauvee`, `garrow_bras`.
- [x] Entraves utilisées : runes, voix, discretion, seul, portes, danger, bluff, souvenirs, froid, et toutes dans l'examen.
- [x] Seuils réglés avec `npm run analyse -- affinites` ; morts dans l'acte : environ 8 % des parties (Porte 5 %, Fosse 3 %).
- [x] Lieux ajoutés : `aca_examen`, `aca_fosse`, `aca_terrain`.

### 3.2 Acte III : le Royaume des Rêves (`histoire/acte3_reves.txt`, réserves `ev_rivage.txt` et `ev_cite.txt`) : terminé
- [x] Réécrit en version longue : 31 scènes par partie (23 du fichier et 7 à 8 événements), environ 11 700 mots.
  - **Le Rivage, jour 1** : l'arrivée, le Charognard (caché ou au combat, 7 choix dont 4 par famille), la rencontre au Chevalier Agenouillé, la marée (combat d'escalade, Cassie à porter, chute possible), la nuit sur la statue.
  - **Jour 2** : la marche, l'épée de Lior trouvée sur un squelette (lien avec l'Acte II), trois rôles (chasse avec Nephis et sa mère ; éclaireur avec Sunny et le mur de Mara, lien avec la bande 4471 ; écoute avec Cassie et sa vision du gardien blanc), puis **la nuit des Rampants** (combat, 9 choix, mort possible).
  - **Jour 3** : la chaussée, **Rhyse** retrouvé la jambe brisée (l'emmener, mentir et prendre sa lance, le laisser, l'achever) ; **le Centurion de Nacre** (12 choix : de front, Lance Rouge, 5 par famille, piège de la marée, Cassie ou Rhyse en appât, détour).
  - **La Cité Sombre** : Effie, le Château (6 réponses à Gunlaug, mort si on reste debout sans le courage) ou le temple du dehors ; les semaines ; **le fouet** au Château (Tobin, 6 choix, prendre sa place) ou **les collecteurs** au temple (combat contre Vorn, mort possible).
  - **Le complot et la veille** (avec qui passer la dernière nuit), **la nuit de l'ascension** (Rhyse, Ilse, Kai et les gens du Château changent de camp selon les choix passés) ; Harus (10 choix, dont le geste de Garrow, et l'épargner), Gunlaug (combat contre son emprise, mort possible), Caster (l'épargner, le laisser à Nephis, le tuer), la trahison ; le trône (le refuser, l'ouvrir à tous, le prendre) ; **la Flèche Écarlate** devenue un combat (7 choix dont 3 par famille).
- [x] Fins et jalons gardés : « Ceux qui sont revenus », « Le prix du passage », « Seul{|e} de l'autre côté », « Celui qui a entendu » (désormais ouvert aux secrets des 5 Premiers Cauchemars), « Le Seigneur du Château Lumineux » (passé de 31 % à environ 10 % des fins au hasard), « Celui qui a tenu la porte ».
- [x] Réserves : `rivage` (nouvelle, 7 événements : l'épave, le coquillage qui chante, le Dormeur dans le corail vif, les Crabes-Lames (combat), le reflet des compagnons du Premier Cauchemar, les œufs de Charognard) et `cite` (7 événements : le marché, la grande chasse et la bête des égouts (combat), Lin, la chanson de Kai, Ilse et le garde Brann (si on l'a sauvée à l'Académie), le pendu, la cathédrale noire avec Sunny).
- [x] Flags gardés : `exploit_reves`, `fin_*`, `nature_divine`, `sacrifie`, `secret_sunny`, `trahi`, `info_chateau`, relations Sunny, Nephis, Cassie, Kai, Effie. Avertissements de cohérence `a3_cache` et `a3_mer` réglés.
- [x] Entraves : runes, danger, peur, eau, faim, discretion, bluff, voix, sommeil, seul, portes, tuer, frapper, secret, souvenirs.
- [x] Lieux ajoutés : `rivage_statue`, `corail_vif`, `cite_temple`.
- [ ] À surveiller : les morts de l'Acte III sont nombreuses au hasard (Rampants et Centurion, environ 5 % des parties chacun) ; c'est voulu (ton brutal, reprise à la mort), mais à revoir si l'utilisateur trouve l'acte trop punitif.

### 3.3 Acte IV : le monde éveillé (`histoire/acte4_eveil.txt`, réserves `eveil` et `sud` dans `ev_eveil.txt`) : terminé
- [x] Réécrit en version longue : 24 scènes par partie (18 du fichier et 6 événements).
  - **Le retour** : l'hôpital, la maison (selon l'origine et le Défaut), **l'escalier de la Fosse** où les survivants peignent les noms des morts de l'Acte III (selon qui est mort et comment on est revenu), les offres.
  - **Une épreuve par faction** : le duel contre Ser Aldric chez Valor (combat, puis serment, avec la possibilité de vendre Nephis) ; le dîner du Clan Song (faire parler un traître, refuser ou bluffer) ; la Porte de l'école avec l'équipe de Brok (combat contre les Ricaneurs) ; le tunnel de la ligne quatre avec Nephis (combat contre une Anguille de Rouille).
  - **La Porte des Périphéries** : le Moissonneur de Suie (combat, 8 choix, mort possible) ; les civils et la tour qui penche (choisir les enfants ou les vieillards, ou tenter les deux) ; le cœur de la Porte (la forme enchaînée qui fuit) ; l'ordre de la faction.
  - **Le Quadrant Sud** : la Route des Glaces (combat contre les Rôdeurs, puis le dernier camion), le port (les listes, puis la passerelle et la foule), ou les éclaireurs de Sigrun (la chaîne de Portes, le Gardien Givré en combat, mort possible).
  - **La Falaise du Dernier Convoi** devenue un combat (8 choix, dont 4 par famille et une mort certaine si l'on descend frapper le Colosse) ; Vrai Nom gardé pour la ligne tenue et la Porte ralentie.
- [x] Réserves : `eveil` 8 événements (interview, Sunny, l'attentat du métro (combat), le dossier de Varga, le bal, la mère d'un Héritier mort (Rhyse ou Lior), Garrow et les nouveaux Dormeurs) ; `sud` 6 événements (le chien, le déserteur, l'aurore, la crevasse (combat), les pillards).
- [x] Flags gardés : `faction_*`, `serment_valor`, `agent_song`, `celebre`, `exploit_monde`, `rapport_chaine`, `secret_porte`, statut de Brok.
- [x] Le Maître de Valor « Dame Ilse » devient **Dame Isolde** (Actes IV à VI), pour ne plus partager la relation `Ilse` avec la fille de l'Académie.
- [x] Entraves utilisées : humains, memoire, loyaute, defi, secret, bluff, frapper, voix, eau, sommeil, portes, malheur, froid, danger, confiance, discretion, faim, runes.

### Correction des récits décalés (7 décembre, signalé par l'utilisateur)
- [x] Bug : après un choix suivi d'un tirage d'événements, le texte suivant racontait autre chose, et le récit du choix n'arrivait que deux scènes plus tard. Le moteur accepte maintenant des lignes `+` sous un choix (récit immédiat, affiché juste sous le choix, seulement si le test réussit) : voir `docs/DSL.md`. 105 paragraphes déplacés automatiquement, 3 à la main ; le validateur signale désormais tout « récit décalé ».
- [x] Bug : des réussites racontées après un échec (flag posé avant le `test`) : 20 textes protégés (Académie, Rivage, Song, Cloches, Mine, Vaudrenne). Outil de contrôle : `node outils/recits.js`.
- [x] Deuxième passe (9 décembre, nouveau signalement) : « récit sauté ». Un choix menait à une scène qui ne le racontait pas (souvent une scène plus tardive, comme « Le dernier matin »), puis venaient les événements, et c'est seulement la scène d'après qui racontait le choix. 7 cas déplacés dans le choix lui-même (Col jours 2 et 3, Lamentation, Vaudrenne, Cour). Le validateur signale désormais aussi ce motif (« récit sauté »).
- [x] Numéro de version affiché en bas de l'écran titre (date de construction), pour vérifier qu'on ne joue pas une ancienne version gardée en cache.
- [x] Deux choix du Col qui recevaient le même récit : chacun a maintenant le sien.
- [x] Récits immédiats ajoutés aux choix d'événements des réserves en version longue (Prologue, 5 Premiers Cauchemars, Académie, Rivage, Cité, monde éveillé, Sud) : 316 récits. Reste sans récit la réserve du prototype (`ev_audela`), à traiter quand ces actes seront réécrits.

## Point de reprise (22 décembre)

**État** : tout est commité et poussé sur `main` . `npm run valider` sans erreur, `npm run test:e2e` : 6 tests passent. Le jeu est en ligne sur https://imranewq.github.io/sort-du-cauchemar/ (dépôt public, Pages activé, publication automatique à chaque envoi). L'écran titre affiche la date de version.

**Ce qui a été fait depuis l'étape 2** :
- Actes II, III, IV réécrits en version longue, avec 4 nouvelles réserves ou réserves étoffées (`aca`, `rivage`, `cite`, `eveil`, `sud`).
- Dame Ilse (Valor) renommée Dame Isolde.
- Moteur : récit immédiat des choix (lignes `+` sous un choix, voir `docs/DSL.md`). Correction des bugs signalés par l'utilisateur : récits décalés et récits sautés (le résultat d'un choix raconté après les événements, deux scènes plus tard), réussites racontées après un échec. Le validateur signale ces deux motifs. Outil : `node outils/recits.js`.
- Récits de conséquence ajoutés à 316 choix d'événements (toutes les réserves en version longue).

**Règles à respecter en écrivant (apprises sur ces bugs)** :
- Un choix qui mène à `~reserve>suite`, ou à une scène qui ne le raconte pas suivie d'un tirage : son résultat va dans des lignes `+` sous le choix, jamais dans la scène d'après.
- Chaque choix d'événement (`-> @retour`) a une ligne `+` qui raconte sa conséquence.
- Un flag posé avant un `test` ne doit pas faire raconter une réussite après un échec : protéger avec `& !flag:échec` ou poser le flag après le test.
- Vérifier avec `npm run valider -- --parties 2000 --detail` (aucun « récit décalé » ni « récit sauté » dans ses propres scènes) et `node outils/recits.js`.

**Avertissements restants** : aucun.

## Étape 4 : en cours

### Relecture du code (22 décembre)
- [x] Moteur : le coût d'un Défaut se calcule après le résultat du `test` (un essai raté ne coûte plus comme une réussite) ; accords dans les noms de Souvenirs, d'Échos, de rangs et de titres ; sauvegardes abîmées remises d'aplomb au chargement.
- [x] Interface : plus de bouton mort si une scène est introuvable, clavier (1 à 9 pour choisir, Espace pour afficher tout le texte), carte qui suit le héros, panneau latéral qui se souvient de son état, animations et son arrêtés ou allégés quand ils ne servent pas.
- [x] Outils : le validateur vérifie aussi les accords des objets et des blessures ; `recits.js` donne beaucoup moins de faux positifs ; nouvelle commande `npm run analyse -- trajet <de> <à>` (scènes et mots d'un acte entier).
- [x] Récit : au Col des Mille Lames, un vol raté ne donne plus le couteau.

### Acte V et Deuxièmes Cauchemars (22 décembre)
- [x] **La Cour du Roi Sans Visage** (`2_cour.txt`, réserve `cour` de 8 événements) : 17 scènes par partie (12 du fichier et 5 événements), environ 6 000 mots. 3 morts, 6 issues, et la fin définitive « Le Roi au Visage Neuf ».
- [x] **La Neuvième Légion** (`2_legion.txt`, réserve `armee` de 8 événements) : 18 scènes par partie (13 et 5), environ 5 600 mots. Nouveaux : la tempête de verre (combat), le choix des outres (sans bonne issue), la dernière halte, le boss à 9 choix. 2 morts, 6 issues, et la fin définitive « La Légion qui ne s'Arrête Pas ».
- [x] **Acte V** (`acte5_maitre.txt`, réserve `maitre` de 6 événements) : 14 scènes par partie après le Cauchemar. Le réveil, la mission, la route, la Couture (combat contre un Maître, l'Homme aux Deux Manteaux), le garçon aux deux manteaux (6 choix, aucun bon), la veille (Sunny, Nephis, le mur ou l'armurier).
- Acte V complet : 32 à 35 scènes par partie (médiane 33).
- Fil à reprendre dans l'Acte VI : les deux Souverains sont d'accord pour que la guerre ait lieu. Flags posés : `cherche_paix`, `observe_guerre`, `prepare_guerre`, `conseil_echelles`, `milan_*` (valor, song, verite, fuite, tue, garde), `pacte_sunny`, `promesse_nephis`, `armurier_*`, `cherche_jana`, `gaspard_*`, `couture_*`.
- Affinités médianes en arrivant à la Couture : courage 45, ruse 32, compassion 48, cruauté 26, ambition 17, loyauté 38, curiosité 36, survie 55. Les seuils de l'Acte VI (20) sont donc à relever.

### Acte VI et Troisième Cauchemar du Brasier (22 décembre)
- [x] **La Ville qui Brûle Chaque Nuit** (`3_brasier.txt`, réserve `brasier` de 8 événements dans `ev_brasier.txt`) : 17 scènes par partie (12 et 5), environ 6 000 mots. La ville renaît chaque matin, pas le héros. 4 pistes (Aurel, les Veilleurs, le palais, les canaux), Nino, l'émeute (combat), la Reine-Bûcher (10 choix). 2 morts, 6 issues, le secret `secret_cauchemar3` (l'armée aux torches était celle de la ville) et la fin définitive « La Trois Cent Treizième Nuit ».
- [x] **Acte VI** (`acte6_guerre.txt`, réserve `guerre` de 8 événements dans `ev_guerre.txt`) : 15 scènes par partie environ, en plus du Cauchemar. Cinq voies (Valor, Song, Nephis, les Sans-Clan, sa bannière), chacune avec un combat et une blessure ; la Mâchoire (combat commun, puis les cordes) ; la bataille des Os (Haldane, l'hôpital ou la porte, le regard des Souverains, la poussière) ; le champ. 2 morts et la fin définitive « Le Serment Éternel ».
- Acte VI complet, Cauchemar compris : 32 à 35 scènes par partie (médiane 32).
- Nouveau lieu : `machoire`.
- Fils à reprendre dans l'Acte VII : les Souverains ont vu le héros (`purge_vu`, `purge_descend`, `purge_soutient`, `champ_*`), Haldane vivant ou mort (`haldane_*`), Corvin (toujours vivant) et Pim (`pim_promesse`), le bonbon de Nephis (`promesse_bataille`), Nour et Aldric (`fraternise_*`), l'émissaire (`emissaire_ecoute`, `emissaire_chasse`), `preuves_purge`, `cherche_preuves`, `rivaux_elimines`, `lettre_iris`, `jana_*`.
- Affinités médianes à la bataille des Os : courage 56, ruse 43, compassion 70, cruauté 34, ambition 21, loyauté 48, curiosité 45, survie 68. Les seuils de l'Acte VII et du Quatrième Cauchemar (20 à 28) sont donc à relever.

### Acte VII et Quatrième Cauchemar de la Tour (22 décembre)
- [x] **La Tour des Mille Rois** (`4_tour.txt`, réserve `tour` de 8 événements dans `ev_tour.txt`) : 16 scènes par partie (11 et 5), environ 6 300 mots. L'escalier (une marche, un mort), le Roi de Fer, un étage au choix (enfants, chantier, conseil d'Adhémar, Nephis), la Reine des Miroirs, le Roi Mendiant, la dernière marche (Ostrel), le Premier Roi (7 choix). 2 morts, 4 victoires, le secret `secret_cauchemar4` (le « Premier Roi » est le maçon, il jette les prétendants pour les sauver du trône) et la fin définitive « Le Millième Roi ».
- [x] **Acte VII** (`acte7_sommet.txt`, réserve `sommet` de 10 événements dans `ev_sommet.txt`) : 15 scènes par partie environ, en plus du Cauchemar. Quatre voies de trois ou quatre scènes (la vérité et le Molosse, le Domaine et le Rêveur sous la craie, Nephis et la Glacière, le marché et Iseut Varenne), chacune avec un combat et une blessure ; le Masque d'argent (Lars Vikander) ; le Concile ; le gouffre. 2 morts et la fin définitive « Le Masque d'Argent ».
- Acte VII complet, Cauchemar compris : 30 à 35 scènes par partie (médiane 31).
- Nouveau lieu : `glaciere`. La réserve `audela` (Acte VIII, prototype) est maintenant seule dans `ev_audela.txt`.
- **La vérité posée, à résoudre dans l'Acte VIII** : la salle du Concile est pendue à une chaîne d'argent noir, au-dessus d'une main immense et maigre qui remonte et qui cherche (elle remet une tasse droite, elle demande « Encore ? », elle ne prend personne : ce sont les Souverains qui jettent). Les Souverains croient que chaque nouveau Suprême la réveille, d'où la purge. Ils ont tort : ils ont tué ceux qui auraient tenu la chaîne. Le trône de la Tour cachait l'autre bout de cette chaîne (`derriere_trone`, `macon_maillon`). Le Sort s'est tu.
- Autres fils pour l'Acte VIII : les gestes du gouffre (`gouffre_*`, `rate_*`), les deux petits Souverains (Lagunes, Cendregris, mort si `gouffre_pousse`), l'enfant de trois cents ans, Iseut (`iseut_*`), Vikander (`assassin_allie`, `vikander_*`), Ostrel (`dalle_*`, `conseil_corde`), le maçon Émile, les gardés de la Glacière (Noor), les photos de la rue (`verite_publique`), le Rêveur (`reveur_*`), Luc Arnal (`loi_*`), Hanne Voss (`voss_*`).
- Affinités médianes en arrivant à l'Acte VIII : courage 77, ruse 53, compassion 87, cruauté 41, ambition 30, loyauté 56, curiosité 54, survie 80. Les seuils de l'Acte VIII (20 à 30) sont donc à relever.
- Vérifié : validateur sur 2 graines (0 erreur, 0 avertissement), 6 tests navigateur.

### Acte VIII, Cinquième Cauchemar et Épilogue (22 décembre)
- [x] **La Voix du Sort** (`5_voix.txt`, réserve `voix` de 8 événements dans `ev_voix.txt`) : 15 scènes par partie (10 et 5), environ 5 000 mots. L'autre côté, le premier maillon (le Premier Cauchemar vu par l'envers, un texte par Cauchemar), la Faim (combat, 7 choix), la table des dieux, un lieu au choix (tiroirs, forge, quai, chaise), le Veilleur, la porte (6 choix, 4 issues), le Sacre. 2 morts, le secret `secret_cauchemar5` (la phrase, ou les treize poignées) et la fin définitive « La Place Vide ».
- [x] **Acte VIII** (`acte8_audela.txt`, réserve `audela` réécrite, 10 événements dans `ev_audela.txt`) : 14 scènes par partie en plus du Cauchemar. Quatre voies de trois scènes (les archives du silence et Lise, Valor et Song, les amis et la Cité Sombre qui se lève, le Domaine et la main), chacune avec un combat et une blessure ; la Nuit des Portes (trois lieux, on ne peut être que dans un) ; l'aube ; la Première Porte ; le seuil. 3 morts.
- [x] **Épilogue** (`epilogue.txt`) : après `a8_choix`, six directions (`a8_voie_*`) mènent à **22 fins**, dont 5 secrètes. Chaque direction a au moins une fin toujours ouverte :
  - tenir : Le Gardien de la Chaîne (toujours), Les Deux Veilleurs, La Nouvelle Voix, Encore (secrète) ;
  - régner : La Treizième Chaise (toujours), Le Souverain Juste, L'Empereur des Rêves, L'Héritier des Mille Rois ;
  - ensemble : La Tablée (toujours), Le Tour de Garde, L'Étoile et l'Ombre, La Paix des Cendres ;
  - briser : Le Monde sans Rêves (toujours), Celui qui a Brisé le Sort (secrète), La Porte Murée (secrète) ;
  - partir : Le Dernier Survivant (toujours), Les Neuf Vies du Chat (secrète), L'Ombre Libre, Après, Les Royaumes Rendus (secrète) ;
  - la Faim : La Chute (toujours), Le Repas.
- **La vérité de l'histoire** (à respecter dans les prochains Cauchemars) : la Faim a dévoré le monde des dieux. Les treize dieux ont fermé la porte et ont tiré à la courte paille, en trichant, qui la tiendrait de l'intérieur : c'est tombé sur le plus jeune, un enfant de neuf ans. « On revient dans une heure. » Ils sont morts en route (la Plaine des Dieux Morts, douze corps, la main tendue). L'Enchaîné, c'est lui, et le Sort est sa voix. Les Cauchemars sont ses souvenirs du monde mort, et des essais pour trouver la relève. « Encore ? » veut dire « encore une heure ? ». La phrase de la Flèche est celle de la relève : « C'est l'heure. »
- Nouveaux lieux : `archives_silence`, `ad_maillons`, `ad_table`, `ad_veilleur`.
- Affinités médianes au choix final : courage 92, ruse 63, compassion 107, cruauté 46, ambition 37, loyauté 70, curiosité 63, survie 88.
- « Celui qui a Brisé le Sort », « Après » et « Les Royaumes Rendus » ne sortent presque jamais au hasard. La recherche ciblée du validateur les trouve.
- Vérifié : validateur sur 3 graines (0 erreur, 0 avertissement), 6 tests navigateur.

### Troisième Deuxième Cauchemar : Le Bois des Lanternes Mortes (22 décembre)
- [x] **Le Bois des Lanternes Mortes** (`2_lanternes.txt`, préfixe `s5_`, réserve `lanternes` de 8 événements) : 17 scènes par partie (12 et 5), environ 5 700 mots. 2 combats, 2 morts, 5 issues, et la fin définitive « La Dernière Lanterne ».
- L'histoire : Dernier-Feu, un village dans une nuit sans fin, brûle les souvenirs de ses morts pour tenir la brume à distance. Celui qui donne un souvenir l'oublie.
- La vérité (`s5_07`) : la lanterne du mât n'a jamais eu besoin de rien. Le premier Allumeur, en deuil de sa fille, y a enfermé l'aube, prise au Cerf. Le village a brûlé ses morts pour rien, et le Cerf Éteint cherche seulement sa lumière.
- Le choix sans bonne issue (`s5_06`) : faire oublier un mort, une vivante, soi-même, ou refuser.
- Entrée : une troisième image dans `a5_debut`. « Laisser le Sort choisir » est maintenant un tirage entre les trois Cauchemars, selon les affinités dominantes.
- Retour : flags `lan_fin_*` (aube, force, route, noms, brasier) racontés dans `a5_ascension`, et `cauchemar2_lanternes` dans `a5_route`.
- Nouvelle ambiance `bois`, 4 lieux.
- Vérifié : validateur sur 3 graines (0 erreur, 0 avertissement), 6 tests navigateur.

### Deuxième Troisième Cauchemar : Les Îles Suspendues (22 décembre)
- [x] **Les Îles Suspendues** (`3_iles.txt`, préfixe `i6_`, réserve `iles` de 8 événements) : 17 scènes par partie (12 et 5), environ 5 900 mots. 3 combats, 2 morts, 5 issues, et la fin définitive « Les Mains Pleines ».
- L'histoire : des îles pendues à des chaînes. Quand le fer touche le trait rouge, il faut jeter du poids, et quand il n'y a plus de meubles, quelqu'un. « Un berceau, un départ. »
- La vérité (`i6_07`) : une géante, Celle-Qui-Tient, a soulevé le pays pour le sauver. Le danger est passé depuis neuf cents ans, elle voulait reposer les îles. Les Fondateurs, terrifiés, lui ont rivé les doigts. Les secousses sont sa question (« Je pose ? »), et ce sont les rivets qui font casser les chaînes.
- Le choix sans bonne issue (`i6_05`) : Odon, Firmin, le grain ou le trait repeint.
- Entrée : nouvelle scène `a6_chute` (Acte VI) avec deux images, et un tirage selon les affinités dominantes. La Bibliothèque des Morts devra y ajouter la sienne.
- Retour commun par `t6_saint` : flags `isl_fin_*` (pose, une, corde, tue, rivet), puis `cauchemar3_iles` dans `a6_bataille`.
- Nouvelle ambiance `ciel`, 5 lieux.
- Vérifié : validateur complet sur 3 graines (0 erreur), 6 tests navigateur. La validation rapide (3 000 parties) signale à tort `porte_malheur` impossible, comme déjà constaté.

**Prochaine étape** : l'histoire principale est maintenant entièrement en version longue. Il manque 3 Cauchemars pour atteindre les 15 prévus : La Bibliothèque des Morts (3e), Le Cœur du Dieu Mort (4e), Le Dernier Jour des Dieux (5e). Commencer par La Bibliothèque des Morts. Chaque nouveau Cauchemar apporte sa fin définitive et sa réserve ; il faudra encore une dizaine de fins pour approcher de 50.

- [x] Acte VI et Troisième Cauchemar du Brasier
- [x] Le troisième Deuxième Cauchemar (Le Bois des Lanternes Mortes)
- [x] Le deuxième Troisième Cauchemar (Les Îles Suspendues)
- [ ] Le troisième Troisième Cauchemar (La Bibliothèque des Morts)
- [x] Acte VII et Quatrième Cauchemar de la Tour
- [ ] Le deuxième Quatrième Cauchemar (Le Cœur du Dieu Mort)
- [x] Acte VIII, Cinquième Cauchemar de la Voix, Épilogue (22 fins)
- [ ] Le deuxième Cinquième Cauchemar (Le Dernier Jour des Dieux)
