/* Une partie complète, de l'écran titre à une fin, sans erreur JavaScript.
   Le même test tourne sur un écran de PC et sur un écran de téléphone. */
import { test, expect } from '@playwright/test';

function graine(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

for (const g of [7, 42]) {
  test('partie complète (graine ' + g + ')', async ({ page }) => {
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
    // Texte instantané et son coupé pour aller vite
    await page.addInitScript(() => localStorage.setItem('sdc_param', JSON.stringify({ vitesse: 4, musique: 0, effets: 0 })));
    const rng = graine(g);
    await page.goto('/');
    await expect(page.locator('#tCompteur')).toContainText('Fins découvertes');
    await page.click('#tNouvelle');

    // Création du personnage : origine, genre, âge, nom
    for (let i = 0; i < 3; i++) {
      const choix = page.locator('#choix button.choix');
      await expect(choix.first()).toBeVisible();
      const n = await choix.count();
      await choix.nth(Math.floor(rng() * n)).click();
    }
    await page.fill('#champNom', 'Testeur');
    await page.click('#validerNom');

    let morts = 0, pas = 0, fin = null, ouvertPanneau = false;
    while (pas++ < 1500) {
      if (await page.locator('#ecranMort').isVisible()) {
        morts++;
        expect(morts, 'trop de morts').toBeLessThan(80);
        await page.click('#mAuto');
        continue;
      }
      if (await page.locator('#ecranFin').isVisible()) {
        const suite = page.locator('#finBoutons button', { hasText: /Commencer l'Acte|Continuer/ });
        if (await suite.count()) { await suite.first().click(); continue; }
        fin = await page.locator('#finSur').textContent();
        break;
      }
      const choix = page.locator('#choix button.choix:not([disabled])');
      await expect(choix.first()).toBeVisible({ timeout: 10000 });
      // Une fois en cours de partie, on ouvre le panneau Personnage puis la carte (vérifie qu'ils s'affichent sans erreur)
      if (!ouvertPanneau && pas === 40) {
        ouvertPanneau = true;
        await page.click('#bPerso'); await expect(page.locator('#contenuCote')).toContainText('Identité');
        await page.click('#bCarte'); await expect(page.locator('#carteSvg')).toBeVisible();
        await page.click('#bJournal'); await expect(page.locator('#contenuCote')).toContainText('Chronologie');
        await page.click('#fermerCote');
      }
      const n = await choix.count();
      await choix.nth(Math.floor(rng() * n)).click();
    }
    expect(fin, 'aucune fin atteinte').toMatch(/^FIN — /);
    // La fin est comptée sur l'écran titre
    await page.click('#finBoutons button:has-text("Écran titre")');
    await expect(page.locator('#tCompteur')).not.toContainText('Fins découvertes : 0');
    expect(erreurs, erreurs.join('\n')).toEqual([]);
  });
}

test('sauvegarde, export et rechargement', async ({ page }) => {
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.addInitScript(() => localStorage.setItem('sdc_param', JSON.stringify({ vitesse: 4, musique: 0, effets: 0 })));
  await page.goto('/');
  await page.click('#tNouvelle');
  for (let i = 0; i < 3; i++) await page.locator('#choix button.choix').first().click();
  await page.fill('#champNom', 'Mara');
  await page.click('#validerNom');
  await page.locator('#choix button.choix').first().click();
  const scene = await page.locator('#sceneInner').getAttribute('data-scene');
  await page.click('#bSauv');
  await page.locator('.slot', { hasText: 'Emplacement 1' }).locator('button', { hasText: 'Sauver' }).click();
  await page.locator('#boite button', { hasText: 'Fermer' }).click();
  await page.click('#bMenu');
  await expect(page.locator('#tContinuer')).toBeEnabled();
  await page.click('#tCharger');
  await page.locator('.slot', { hasText: 'Emplacement 1' }).locator('button', { hasText: 'Charger' }).click();
  await expect(page.locator('#sceneInner')).toHaveAttribute('data-scene', scene);
  expect(erreurs).toEqual([]);
});
