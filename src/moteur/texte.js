/* =====================================================================
   TEXTE : accords de genre {masc|fém} ou {masc|fém|nb} et jetons {nom}…
   ===================================================================== */
import { NATURES, CAPA_DIVINE } from './constantes.js';

export function accord(s, m, f, nb) {
  const g = s.identite.genre;
  if (g === 'femme') return f;
  if (g === 'homme') return m;
  if (nb != null) return nb;
  return f.startsWith(m) ? m + '·' + f.slice(m.length) : m + '/' + f;
}

/* Capacité d'un Aspect pour un rang donné */
export function capacite(aspect, rang) {
  if (!aspect) return null;
  if (rang === 'divin') return CAPA_DIVINE;
  return aspect.capa[rang] || null;
}

export function jeton(s, k, donnees) {
  const a = s.aspect && donnees.aspects[s.aspect.id];
  const d = s.defaut && donnees.defauts[s.defaut];
  const c = capacite(a, s.rang);
  switch (k) {
    case 'nom': return s.identite.nom;
    case 'vrainom': return s.vraiNom || '???';
    case 'aspect': return a ? a.nom : '???';
    case 'aspect_desc': return a ? remplacer(a.desc, s, donnees) : '';
    case 'nature': return s.aspect ? NATURES[s.aspect.nature].replace('Aspect ', '') : '';
    case 'capa': return c ? remplacer(c[0], s, donnees) : '???';
    case 'capa_desc': return c ? remplacer(c[1], s, donnees) : '';
    case 'defaut': return d ? d.nom : '???';
    case 'defaut_desc': return d ? remplacer(d.desc, s, donnees) : '';
  }
  return null;
}

export function remplacer(txt, s, donnees) {
  return String(txt).replace(/\{([^{}]*)\}/g, (tout, inner) => {
    if (inner.includes('|')) { const p = inner.split('|'); return accord(s, p[0], p[1], p[2]); }
    const v = jeton(s, inner, donnees);
    return v == null ? tout : v;
  });
}

/* Tous les jetons utilisés dans un texte (pour le validateur) */
export function jetonsDe(txt) {
  const r = [];
  String(txt).replace(/\{([^{}]*)\}/g, (t, inner) => { if (!inner.includes('|')) r.push(inner); return t; });
  return r;
}
