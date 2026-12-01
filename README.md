# Le Sort du Cauchemar

Jeu narratif à choix, en français, dans l'univers de **Shadow Slave** (Guiltythree). C'est un jeu de fan non officiel. L'histoire est entièrement écrite à l'avance, sans IA dans le jeu : tes choix décident du chemin, de ton Aspect, de ton Défaut et de ta fin.

## Jouer

- **Navigateur** : le site publié sur GitHub Pages.
- **Android ou Windows** : ouvre le site dans Chrome ou Edge, puis choisis « Installer l'application » (ou « Ajouter à l'écran d'accueil »). Le jeu fonctionne ensuite hors ligne.

## Développer

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run valider
```

```bash
npm run build
```

```bash
npm run test:e2e
```

- `npm run dev` lance le jeu en local, avec rechargement automatique.
- `npm run valider` vérifie toute l'histoire et simule 20 000 parties (`--parties N` pour changer ce nombre, `--detail` pour tout afficher).
- `npm run build` construit le site statique dans `dist/`.
- `npm run test:e2e` lance les tests navigateur (une partie complète sur PC et une sur téléphone).

## Organisation

| Dossier | Contenu |
|---|---|
| `histoire/` | toutes les scènes, dans le langage décrit par [`docs/DSL.md`](docs/DSL.md) |
| `donnees/` | Aspects, Défauts, lieux, crédits |
| `src/moteur/` | analyseur, conditions, effets, attribution de l'Aspect, moteur (sans DOM, réutilisé par les outils) |
| `src/ui/`, `src/audio/` | interface et sons |
| `outils/` | validateur, chargement de l'histoire, génération des icônes |
| `tests/e2e/` | tests Playwright |
| `CLAUDE.md` | consignes de travail (décisions de l’utilisateur, commandes) |
| `docs/` | [plan](docs/PLAN.md), [avancement](docs/AVANCEMENT.md), [langage des scènes](docs/DSL.md) |
| `reference/` | prototype d'origine (voir `reference/LISEZMOI.md`) |

## Publier sur GitHub Pages

Le workflow `.github/workflows/pages.yml` construit et publie le jeu à chaque push sur `main`. Pour l'activer une fois : dans GitHub, va dans **Settings**, puis **Pages**, puis **Source**, et choisis **GitHub Actions**.
