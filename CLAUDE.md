# Instructions pour Claude : « Le Sort du Cauchemar »

À lire en premier à chaque nouvelle session. Voir ensuite `docs/AVANCEMENT.md` (où on en est), `docs/PLAN.md` (plan validé) et `docs/DSL.md` (langage des scènes).

**Où on en est (22 décembre)** : l'histoire principale est entièrement en version longue (Prologue, Actes I à VIII, Épilogue et ses 22 fins), avec 10 Cauchemars sur 15. Lire d'abord `docs/AVANCEMENT.md`, section « Étape 4 », et surtout « La vérité de l'histoire » (Acte VIII). Prochaine étape : les 5 Cauchemars manquants, en commençant par Le Bois des Lanternes Mortes (2e).

## Le projet

Fan-game narratif à choix, **en français**, dans l'univers de *Shadow Slave* (Guiltythree), pour l'usage personnel de l'utilisateur.

- Les textes sont **originaux** : seuls les noms et les concepts viennent du livre (Sort, Cauchemars, Aspects, Défauts, rangs, Souvenirs, Échos, Royaume des Rêves, Clans, personnages canon).
- L'histoire est pré-écrite, sans IA dans le jeu.
- Le jeu est en HTML, CSS et JS avec Vite, publié en PWA sur GitHub Pages.
- Le dépôt est `imranewq/sort-du-cauchemar` : on travaille sur `main` et on pousse à chaque étape.

## Décisions de l'utilisateur (ne pas les remettre en question)

- **Scènes LONGUES** : c'est une exigence explicite de l'utilisateur, qui trouve trop courtes les scènes de 2 ou 3 paragraphes du prototype.
  - Grandes scènes (arrivée dans un Cauchemar, boss, révélations, choix majeurs) : 500 à 800 mots, soit 6 à 10 paragraphes, avec dialogues, détails du lieu et état intérieur du personnage.
  - Scènes courantes : 300 à 450 mots.
  - Transitions et événements : 200 à 300 mots.
  - Couper les longues scènes en pages avec `---`.
  - Les scènes du prototype seront aussi réécrites en version longue au fil des étapes.
- **Objectifs de contenu, tous gardés** : environ 100 Aspects (au moins 2 par paire d'affinités, soit 28 paires), environ 30 Défauts, 15 Cauchemars, environ 50 fins, au moins 150 événements, et 150 à 250 scènes par partie. Chaque scène importante propose 3 à 5 choix de tons variés.
- **Ton plus brutal** que le prototype : plus de morts, des choix sans bonne issue. La violence pèse par ses conséquences, sans gore gratuit.
- **Trame proche du roman mais libre** : le héros peut changer le destin des personnages canon. Les nouveaux Cauchemars sont des créations originales.
- **Premier Cauchemar** : orienté par le Prologue (origine, affinités, image avant le sommeil), puis tiré au sort parmi 2 ou 3.
- **Aspect** : attribué par un score (affinités, exploits, secrets, sacrifices, trahisons, alliances, Cauchemar traversé), avec un léger hasard entre ex aequo. Deux styles de jeu différents doivent presque toujours donner des Aspects différents. Chaque Aspect a un nom, une description, des tags et une capacité par rang. Le Défaut ne change jamais.
- **Rythme : profondeur d'abord.** Chaque étape est entièrement écrite et vérifiée avant la suivante, et le jeu reste jouable de bout en bout.
- **Plateforme : PWA seule.** Pas d'APK ni d'`.exe`.
- **Images : décors seulement**, sous licence CC0 ou CC-BY, crédités dans `CREDITS.md` et `donnees/credits.js`. Aucun portrait, et rien du manga, de l'animé ou des couvertures.
- **Règle de cohérence** : quand plusieurs choix mènent à la même scène, chaque choix pose son propre flag, et la scène suivante raconte ce que le joueur a fait.

## Façon de travailler (obligatoire)

1. Avancer par étapes (voir `docs/PLAN.md`).
2. À la fin de chaque étape :
   - lancer `npm run valider` (sans aucune erreur) et `npm run test:e2e` ;
   - mettre à jour `docs/AVANCEMENT.md` (chiffres et cases à cocher) ;
   - faire un commit, puis pousser.
3. Pousser aussi en cours d'étape, après chaque gros morceau écrit (un Cauchemar par exemple). Le conteneur est temporaire.
4. Écrire en français, dans un style simple, sombre et vivant. Pas de copier-coller entre les scènes : chaque Cauchemar a son atmosphère.
5. En cas de doute sur un choix important (moteur, structure, trame), demander à l'utilisateur.
6. Effets placés après `test` dans un choix : appliqués seulement en cas de réussite. Les conséquences d'un échec vont dans la scène d'échec.
7. **Les Aspects et les Défauts doivent compter** (demande de l'utilisateur) :
   - chaque combat (`@combat`) a des choix par famille d'Aspect (`si famille:…`), un mauvais choix qui blesse (`blessure …`) ou tue, et un bon choix qui fait survivre ou vaincre ;
   - les blessures nommées pèsent sur les choix suivants (`bloque blessure:…`) ;
   - marquer les choix avec les compteurs conventionnels (`compte mensonge+1`, `meurtre`, `epargne`, `affront`, `recul`, `cruaute`, `commande`) : le moteur applique le Défaut tout seul ;
   - utiliser aussi `bloque dtag:… :: raison` pour les autres entraves (voir `docs/DSL.md`).

## Commandes

```bash
npm install
```

```bash
npm run valider
```

```bash
npm run valider -- --parties 2000 --detail
```

```bash
npm run build
```

```bash
npm run test:e2e
```

```bash
npm run analyse -- longueur 1_mine
```

```bash
npm run analyse -- affinites a2_reveil
```

```bash
npm run analyse -- aspect etendard
```

- `npm run valider` vérifie la structure, simule 20 000 parties et cherche chaque fin et chaque Aspect.
- `npm run valider -- --parties 2000 --detail` est la version rapide, avec tous les avertissements.
- `npm run test:e2e` lance Playwright 1.63.0 : une partie complète sur PC et une sur téléphone. Les navigateurs sont dans `/opt/pw-browsers`.
- `npm run analyse -- longueur <motif>` : scènes jouées par partie dans les fichiers dont le nom contient `<motif>` (événements tirés comptés à part), mots, et issues. Sert à vérifier la longueur d'un acte ou d'un Cauchemar.
- `npm run analyse -- trajet <de> <à>` : scènes jouées et mots entre deux scènes, et où les autres parties s'arrêtent (un acte entier : `trajet a5_debut a6_debut`).
- `npm run analyse -- affinites <scène>` : quartiles des affinités en arrivant à une scène. Sert à régler les seuils des `test`.
- `npm run analyse -- aspect <id>` : qui gagne quand on vise cet Aspect, et le meilleur écart de score. Sert à rééquilibrer un Aspect « impossible à obtenir ».

Commits :
- auteur `imranewq <imranewq@users.noreply.github.com>` ;
- terminer le message par les lignes `Co-Authored-By` et `Claude-Session` données par le système ;
- pousser avec `git -c push.negotiate=true push origin main`. L'avertissement « push negotiation failed » n'est pas une erreur.

## Méthode d'écriture d'un acte ou d'un Cauchemar (apprise à l'étape 2)

1. Lire l'ancien texte, relever les flags et relations lus ailleurs (les garder), noter les fins et jalons.
2. Écrire par morceaux (un jour, ou un tiers de l'acte à la fois), en ajoutant au fichier, puis valider.
3. Structure qui marche : 4 « jours », chacun avec une grande scène d'ouverture, 3 ou 4 branches courantes, un combat (`@combat`) avec ses issues (réussite, blessure, mort), et une réserve d'événements tirée entre les jours (`~reserve*3>suite`). Le boss a 5 à 7 issues dont un secret (`secret_*`, nature rare) et, pour un Cauchemar, une fin définitive.
4. Régler les seuils des `test` avec `npm run analyse -- affinites <scène>` : le seuil doit se situer vers la médiane ou le 3e quartile des affinités à ce moment-là, sinon il ne filtre rien.
5. Vérifier la longueur avec `npm run analyse -- longueur <fichier>`, puis `npm run valider -- --parties 3000 --detail` (régler tous les avertissements de ses propres scènes), puis `npm run valider` complet sur 2 ou 3 graines (`--graine N`). Les validations rapides (3 000 parties) peuvent signaler à tort des Aspects rares : seul le résultat complet compte.
6. Si un Aspect ou Défaut devient « impossible à obtenir » : `npm run analyse -- aspect <id>`, puis lui ajouter des `flags` tirés des nouvelles scènes qui lui correspondent (par exemple les choix de commandement pour l'Étendard Vivant). Ne pas toucher à `ECHELLE` (`src/moteur/aspect.js`) sans raison.
7. Ajouter les nouveaux lieux dans `donnees/lieux.js` (et une ambiance dans `src/ui/ambiance.js` si besoin), et les flags des Aspects propres à un Cauchemar dans leurs `poids`.

## Pièges connus

- Accords : `fier{|ère}` donne « fierère ». Écrire `fi{er|ère}`, `dangereu{x|se}`, `lég{er|ère}`, et ne jamais accorder un mot invariable (`rapide`, pas `rapide{|e}`). Le validateur signale ces erreurs.
- Un choix ne peut avoir qu'un seul `si` : combiner avec `&` et des parenthèses.
- Les flags de réussite (`exploit`, `secret_*`) se placent **après** le `test`.
- Les conditions `?flag:` d'une scène sont évaluées à l'affichage, **après** ses `@effets` et `@si` : pour raconter un flag qu'on pose dans la même scène, poser un flag dédié et le tester.
- **Récit décalé** (bug signalé par l'utilisateur) : un choix qui mène à un tirage d'événements (`~reserve>suite`) se raconte avec des lignes `+` sous le choix, jamais dans la scène `suite`. Et un flag posé avant un `test` ne doit pas faire raconter une réussite après un échec. Vérifier avec `node outils/recits.js`.
- Toute scène de mort doit rester atteignable (sinon erreur « scène inaccessible »).
- Les chiffres des avertissements et des statistiques : les recopier de `npm run valider`, ne pas les deviner.

## Où mettre quoi

| Contenu | Emplacement |
|---|---|
| Scènes | `histoire/*.txt` par acte, `histoire/cauchemars/N_nom.txt` par Cauchemar, `histoire/evenements/*.txt` par réserve |
| Aspects | `donnees/aspects/*.js`, exportant une liste `{ id, paires, tags, nom, desc, capa: { dormeur, eveille, maitre, saint, supreme, sacre }, poids }` (`poids` : voir l'en-tête de `src/moteur/aspect.js`), assemblée dans `donnees/index.js` ; familles dans `donnees/aspects/familles.js` |
| Défauts | `donnees/defauts/*.js` ; entraves dans `donnees/defauts/entraves.js`, règles automatiques dans `src/moteur/defauts.js` |
| Lieux, mondes, noms de Cauchemars (carte et ambiance) | `donnees/lieux.js`. Ajouter chaque nouveau lieu ou Cauchemar ici. |
| Moteur (sans DOM) | `src/moteur/`. L'attribution de l'Aspect est dans `src/moteur/aspect.js`. |
| Interface | `src/ui/` |
| Sons générés | `src/audio/son.js` |
| Ambiances animées | `src/ui/ambiance.js` (table `AMB`) |
| Validateur | `outils/valider.js` ; outils de diagnostic : `outils/analyse.js` |
| Tests navigateur | `tests/e2e/` |
