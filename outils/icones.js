/* Génère public/icone-192.png et public/icone-512.png à partir de public/icone.svg
   (rendu par le Chromium de Playwright). Usage : npm run icones */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RACINE } from './charger.js';

const svg = readFileSync(join(RACINE, 'public/icone.svg'), 'utf8');
const navigateur = await chromium.launch();
for (const taille of [192, 512]) {
  const page = await navigateur.newPage({ viewport: { width: taille, height: taille } });
  await page.setContent('<html><body style="margin:0;background:transparent">' + svg.replace('<svg ', '<svg width="' + taille + '" height="' + taille + '" ') + '</body></html>');
  await page.screenshot({ path: join(RACINE, 'public/icone-' + taille + '.png'), omitBackground: true });
  await page.close();
}
await navigateur.close();
console.log('Icônes générées.');
