import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { chargerHistoire } from './outils/charger.js';

/* La construction échoue si l'histoire contient des erreurs de syntaxe. */
const verifierHistoire = () => ({
  name: 'verifier-histoire',
  buildStart() {
    const { erreurs, scenes } = chargerHistoire();
    if (erreurs.length) this.error('Erreurs dans histoire/ :\n' + erreurs.map(e => '  ' + e.fichier + ':' + e.ligne + ' ' + e.msg).join('\n'));
    this.info?.(Object.keys(scenes).length + ' scènes chargées');
  }
});

const VERSION = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

export default defineConfig({
  define: { __VERSION__: JSON.stringify(VERSION) },
  // Chemins relatifs : le jeu fonctionne sur GitHub Pages (sous-dossier) et en local.
  base: './',
  build: { target: 'es2020', chunkSizeWarningLimit: 2000 },
  plugins: [
    verifierHistoire(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icone.svg', 'icone-192.png', 'icone-512.png'],
      manifest: {
        name: 'Le Sort du Cauchemar',
        short_name: 'Sort du Cauchemar',
        description: "Fan-game narratif à choix, en français, dans l'univers de Shadow Slave.",
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#05060a',
        theme_color: '#05060a',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icone.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,woff2,ogg,mp3}'],
        maximumFileSizeToCacheInBytes: 15 * 1024 * 1024
      }
    })
  ]
});
