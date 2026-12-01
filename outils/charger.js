/* Chargement de l'histoire depuis le disque (outils Node : validateur, plugin Vite). */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyser } from '../src/moteur/analyseur.js';

export const RACINE = fileURLToPath(new URL('..', import.meta.url));
export const DOSSIER_HISTOIRE = join(RACINE, 'histoire');

export function fichiersHistoire(dossier = DOSSIER_HISTOIRE) {
  const res = [];
  const parcourir = d => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) parcourir(p);
      else if (n.endsWith('.txt')) res.push({ nom: relative(RACINE, p), texte: readFileSync(p, 'utf8') });
    }
  };
  parcourir(dossier);
  return res;
}

export function chargerHistoire() {
  return analyser(fichiersHistoire());
}
