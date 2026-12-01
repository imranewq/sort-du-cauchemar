# Avancement

## Chiffres actuels

Chiffres tirés de `npm run valider`.

| | Actuel | Objectif |
|---|---|---|
| Scènes écrites | 339 (texte du prototype) | environ 1 200 à 1 300, en version longue |
| Cauchemars | 7 (2 premiers, 2 deuxièmes, 1 troisième, 1 quatrième, 1 cinquième) | 15 |
| Fins (définitives) | 10 | environ 50 |
| Jalons | 4 | — |
| Aspects | 56 | environ 100 |
| Défauts | 12 | environ 30 |
| Événements tirés au hasard | 49 (12 réserves) | au moins 150 |
| Longueur d'une partie terminée | médiane 120 scènes | 150 à 250 |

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

- **Défauts** : « Dette de Sang » tombe dans environ 63 % des parties au hasard, parce qu'un seul sacrifice suffit. Cela sera revu à l'étape 2 avec environ 30 Défauts et des règles plus fines.
- **Aspects** : le tirage au sort entre 2 Aspects par paire laisse certains Aspects très rares (Serment de Fer : 0,1 %). L'étape 2 passe à un système de score.
- **Fins** : « Le Seigneur du Château Lumineux » représente 31 % des fins atteintes au hasard, car c'est une fin très précoce. « Celui qui a Brisé le Sort » n'est atteinte que par une recherche ciblée, ce qui est voulu pour une fin secrète.
- **Morts** : 59 % des parties jouées au hasard finissent par une mort (avec reprise, le joueur continue). Le ton voulu est plus brutal, donc c'est cohérent.
- 13 avertissements de cohérence (deux choix posent le même flag raconté) sont à reprendre lors des réécritures.

## Prochaine étape : étape 2

- [ ] Système de score pour l'attribution des Aspects, et environ 100 Aspects (au moins 2 par paire d'affinités, plus des Aspects d'exploit, de secret, de sacrifice, de trahison, d'alliance et de Cauchemar).
- [ ] Environ 30 Défauts avec leurs règles d'attribution.
- [ ] Prologue réécrit en version longue, avec un choix du Premier Cauchemar orienté puis tiré au sort.
- [ ] 5 Premiers Cauchemars en version longue : Col et Lamentation réécrits, Vaudrenne, Cloches Muettes et Mine des Chanteurs nouveaux. Chacun avec sa fin définitive.
- [ ] Réserves d'événements du Prologue et de chaque Premier Cauchemar.
