# Le langage des scènes

Toute l'histoire est écrite dans des fichiers texte du dossier `histoire/` :
- un fichier par acte (`acte2_academie.txt`…) ;
- un fichier par Cauchemar (`cauchemars/1_col.txt`…) ;
- des fichiers de réserves d'événements (`evenements/…`).

Tous les fichiers `.txt` du dossier sont chargés, quel que soit leur nom, et l'ordre des scènes n'a pas d'importance. Une ligne qui commence par `#` est un commentaire.

`npm run valider` vérifie tout ce qui est décrit ici. La construction (`npm run build`) échoue si un fichier contient une erreur de syntaxe.

## Une scène

```
=== col_02
@lieu col_forteresse
@journal Le sergent Hask | La cruauté a un nom dans cette forteresse.
?flag:odo_nom :: « Odo », t'a dit le vieil homme. « Retiens-le si tu veux. »
Tu portes ton premier seau jusqu'aux citernes quand le bruit éclate.
---
Hask lève le bras. Le monde entier a décidé de ne pas voir.
* audacieux | T'interposer. -> col_02b ; aff courage+2 ; flag mira_amie
* prudent | Baisser les yeux. -> col_03 ; aff survie+2
```

| Ligne | Rôle |
|---|---|
| `=== id` | Début d'une scène. L'identifiant contient seulement des lettres, chiffres et `_`, et doit être unique. |
| `@lieu id` | Lieu de la scène (carte, ambiance). `@lieu ?` garde le lieu précédent. Les lieux sont dans `donnees/lieux.js`. |
| `@acte id` | Change l'acte : `prologue`, `acte1` … `acte8`, `epilogue`. |
| `@journal Titre \| résumé` | Entrée ajoutée au journal. Le séparateur est ` \| ` (avec des espaces). |
| `@effets e1 ; e2` | Effets appliqués en entrant dans la scène. |
| `@si condition :: e1 ; e2` | Effets appliqués seulement si la condition est vraie. La condition est évaluée **avant** les effets de la scène. |
| `@special …` | Voir plus bas. |
| `@suite id` | Scène suivante pour les jalons, les fins d'acte et les scènes sans choix. |
| `@pool nom` | La scène est un événement de la réserve `nom`. |
| `@condpool condition` | L'événement ne peut être tiré que si la condition est vraie. |
| `@combat` | La scène est un combat : ses choix portent l'icône ⚔. Le validateur exige au moins un choix qui blesse ou tue et, après le Premier Cauchemar, au moins un choix d'Aspect. |
| `@tirage cible \| condition` | Candidat d'un tirage au sort (voir plus bas). La condition est facultative. |
| texte | Un paragraphe. |
| `?condition :: texte` | Paragraphe affiché seulement si la condition est vraie. |
| `[[texte]]` | Paragraphe de la voix du Sort (affiché en bleu, centré). |
| `---` | Saut de page : la scène s'affiche en plusieurs pages, avec un bouton « Suite » entre elles. Une page sans paragraphe visible est sautée. |
| `* ton \| texte -> cible ; …` | Un choix (voir plus bas). |

### `@special`

| Valeur | Effet |
|---|---|
| `@special mort` | Mort du personnage : écran de mort, puis reprise avant le choix fatal. Les morts ne comptent pas comme des fins. |
| `@special aspect` | Le Sort attribue l'Aspect, la nature et le Défaut (fin du Premier Cauchemar). |
| `@special fin Titre` | Fin définitive, comptée dans « Fins découvertes ». |
| `@special jalon Titre` | Étape marquante avec un écran de bilan, puis l'histoire continue (`@suite` obligatoire). Ne compte pas comme une fin. |
| `@special fin_acte N` | Fin de l'acte N : écran de bilan, puis l'acte suivant (`@suite` obligatoire). |

## Les choix

```
* ton | texte -> cible ; effets… ; si condition ; test condition sinon cible2 ; effets de réussite…
```

- **ton** : `prudent`, `audacieux`, `rusé`, `compatissant` ou `cruel`. Il est affiché sur le bouton.
- **cible** : identifiant d'une scène, ou une forme spéciale (voir les événements).
- **`si condition`** : le choix n'apparaît que si la condition est vraie.
- **`bloque condition :: raison`** : si la condition est vraie, le choix reste affiché mais grisé, avec la raison en dessous. Sert aux Défauts (`bloque dtag:peur :: {defaut} : tes jambes refusent d'avancer.`) et aux blessures (`bloque blessure:main_foulee :: Ta main ne serre plus.`).
- **`test condition sinon cible2`** : si la condition est fausse au moment du choix, on va vers `cible2`. Le test est évalué **après** les effets écrits avant lui.
- **Effets** : ceux écrits **avant** `test` s'appliquent toujours. Ceux écrits **après** `test` ne s'appliquent **qu'en cas de réussite**. Les conséquences d'un échec s'écrivent dans la scène d'échec.

> Ancien piège corrigé : dans le prototype, `test … sinon a2_duel_perdu ; flag duel_gagne` posait `duel_gagne` même en cas de défaite.

## Récit immédiat d'un choix (lignes « + »)

```
* audacieux | Tenir ton bord toute la nuit. -> ~rivage*2>a3_jour3 ; flag nuit2_tenir ; test aff:courage>=27 sinon a3_nuit2_blesse
+ Tu as tenu ton bord toute la nuit. À l'aube, tu ne sentais plus tes bras.
+ ?flag:epee_lior :: L'épée de Lior n'a pas tremblé une seule fois.
```

- Les lignes `+ texte` (ou `+ ?condition :: texte`) placées sous un choix racontent tout de suite ce que ce choix a donné. Elles s'affichent en tête de la scène suivante, juste sous le texte du choix, **quelle que soit cette scène** (y compris un événement tiré au hasard).
- Les conditions sont évaluées **après** les effets du choix.
- Si le choix a un `test` et qu'il échoue, le récit n'est pas affiché : c'est la scène d'échec qui raconte.
- **Obligatoire** quand un choix mène à un tirage (`~reserve>suite`) : la scène `suite` ne doit pas raconter ce choix, sinon le joueur lit les événements avant le récit de son action. Le validateur le signale (« récit décalé »).
- Conseillé pour les choix d'événements (`-> @retour`), qui sinon enchaînent sans montrer de conséquence.
- `node outils/recits.js` liste aussi les flags posés **avant** un `test` et racontés par une scène que l'échec atteint aussi : protéger le texte de réussite par un flag de réussite ou d'échec (`& !flag:…`).

## Combats, Aspects, Défauts et blessures

Un combat se joue en un ou deux choix. Le **mauvais** choix mène à une blessure ou à la mort, le **bon** à la survie ou à la victoire.

- **Aspect** : un choix `si famille:ombre` n'apparaît qu'aux Aspects de cette famille. Il utilise souvent `{capa}` (nom de la capacité au rang actuel). Familles : `force`, `garde`, `ombre`, `esprit`, `soin`, `mouvement`, `perception`, `parole`, `element`, `mort`. Pour un boss, un texte propre à un Aspect : `si aspect:bastion`.
- **Défaut** : `bloque dtag:peur :: …` grise un choix pour tous les Défauts portant cette entrave (liste `ENTRAVES` dans `src/moteur/constantes.js`, attribution dans `donnees/defauts/entraves.js`). Un Défaut peut aussi coûter : `@si dtag:mensonge :: blessure gorge Gorge brûlée :: …` dans la scène suivante.
- **Blessures nommées** : `blessure id Nom :: description` (effet). Elles restent jusqu'à `guerit id` ou `guerit tout`, s'affichent dans le panneau, et se testent avec `blessure:id` ou `blessure:nombre>=2`. Une blessure peut bloquer un choix plus tard.

Icônes sur les boutons (elles ne disent jamais si le choix est bon) : ⚔ combat, ✦ choix d'Aspect, ⛓ bloqué par le Défaut, 🩸 bloqué par une blessure.

## Tirage au sort d'une scène

```
=== p_sombrer
@suite col_01
@tirage col_01 | flag:image_neige / flag:image_cloche
@tirage nav_01 | flag:image_mer / flag:image_noir
* audacieux | Tomber. -> @tirage
```

`-> @tirage` choisit au hasard parmi les lignes `@tirage` dont la condition est vraie. Si toutes sont écartées, le tirage se fait parmi toutes. Une cible pas encore écrite est ignorée (avertissement). `@suite` sert de secours.

## Règle de cohérence

Quand plusieurs choix mènent à la même scène, **chaque choix pose son propre flag**, et la scène suivante raconte ce que le joueur a vraiment fait (`?flag:… ::`).

`npm run valider` signale deux choix qui posent exactement les mêmes flags racontés par la scène suivante. Il faut alors vérifier que le texte convient aux deux.

## Conditions

Les atomes se combinent avec `&` (et), `/` (ou) et `!` (non), et avec des parenthèses. `&` est prioritaire sur `/`.

| Atome | Vrai si… |
|---|---|
| `flag:x` | le flag `x` est posé |
| `aff:courage>=4` | l'affinité cachée atteint le seuil (`>=`, `<=`, `>`, `<`, `=`) |
| `compte:mensonge>=2` | le compteur atteint le seuil |
| `rel:Sunny>=10` | le score de relation atteint le seuil |
| `statut:Cassie=mort` | statut de relation : `allié`, `rival`, `ennemi`, `mort`, `inconnu` |
| `orig:peripherie` | origine : `peripherie`, `ville`, `orphelinat`, `vassal` |
| `genre:femme` | genre : `homme`, `femme`, `non-binaire` |
| `cauchemar:col` | le Cauchemar `col` a été traversé (flag `cauchemar_col`) |
| `top:courage` | l'affinité fait partie des deux plus hautes |
| `aspect:bastion` | l'Aspect du personnage |
| `atag:equipe` | l'Aspect porte cette étiquette (`equipe`, `inquietant`, `faim`…) |
| `rang:saint` | rang exact |
| `rangmin:maitre` | rang au moins égal |
| `nature:divin` | nature de l'Aspect : `ordinaire`, `rare`, `divin` |
| `famille:ombre` | l'Aspect appartient à cette famille |
| `defaut:lievre` | le Défaut du personnage |
| `dtag:peur` | le Défaut porte cette entrave |
| `blessure:bras_casse` | le personnage porte cette blessure |
| `blessure:nombre>=2` | nombre de blessures |

Affinités : `courage`, `ruse`, `compassion`, `cruaute`, `ambition`, `loyaute`, `curiosite`, `survie`. Elles ne sont jamais montrées au joueur.

## Effets

| Effet | Rôle |
|---|---|
| `aff courage+2 ruse-1` | modifie les affinités cachées |
| `rel Nom+10 [statut] ["note"]` | relation : score (de -100 à 100), statut, note affichée dans le journal |
| `flag x` / `flag !x` | pose ou retire un flag |
| `compte x+1` | compteur (mensonges, solitude, peur…) |
| `souvenir Nom :: description` | Souvenir (objet) |
| `echo Nom :: description` | Écho (créature liée) |
| `eclat Nom :: description` | Éclat d'âme |
| `div texte` | divergence avec le roman, affichée dans le journal |
| `decouvre lieu` | révèle un lieu sur la carte |
| `lieu id` | déplace le personnage |
| `rang id` | nouveau rang : `dormeur`, `eveille`, `maitre`, `saint`, `supreme`, `sacre`, `divin` |
| `cauchemar+1` | un Cauchemar de plus réussi |
| `vrainom auto` | le Sort accorde le Vrai Nom (selon l'affinité dominante) |
| `blessure id Nom :: description` | blessure nommée |
| `guerit id` / `guerit tout` | soigne une blessure, ou toutes |

## Événements tirés au hasard

- `-> ~reserve>suite` : tire **1** événement de la réserve, puis va à `suite`.
- `-> ~reserve*2>suite` : en tire **2** (un même événement n'est jamais tiré deux fois dans une partie).
- Dans un événement, `-> @retour` passe à l'événement suivant, ou à `suite` quand il n'y en a plus.
- Un événement peut passer par d'autres scènes (sans `@pool`) avant son `@retour`.

## Texte

| Jeton | Remplacé par |
|---|---|
| `{masc\|fém}` | accord selon le genre. Pour le non-binaire, la forme inclusive est construite (`né{\|e}` donne « né·e »). |
| `{masc\|fém\|nb}` | accord avec une forme non binaire explicite |
| `{nom}` | prénom |
| `{vrainom}` | Vrai Nom |
| `{aspect}`, `{aspect_desc}`, `{nature}` | Aspect |
| `{capa}`, `{capa_desc}` | capacité du rang actuel |
| `{defaut}`, `{defaut_desc}` | Défaut |
