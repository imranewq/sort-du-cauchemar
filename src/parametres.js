/* Paramètres du joueur, gardés dans le navigateur. */
import { Stock } from './dom.js';
import { Son } from './audio/son.js';

const DEFAUTS = { taille: 18, vitesse: 2, musique: 50, effets: 70, theme: 'nuit', coteFerme: false };

export const Param = {
  v: Object.assign({}, DEFAUTS, Stock.json('sdc_param') || {}),
  sauver() { Stock.ecrire('sdc_param', JSON.stringify(this.v)); this.appliquer(); },
  appliquer() {
    document.documentElement.style.setProperty('--taille', this.v.taille + 'px');
    document.body.classList.remove('theme-nuit', 'theme-contraste', 'theme-parchemin');
    document.body.classList.add('theme-' + this.v.theme);
    Son.volumes(this.v.musique / 100, this.v.effets / 100);
  }
};
