/* Petits outils pour le DOM. */
export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const hasard = l => l[Math.floor(Math.random() * l.length)];

let minuteur = null;
export function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.classList.remove('cache'); t.style.opacity = 1;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.classList.add('cache'), 400); }, 2800);
}

/* localStorage protégé (navigation privée, stockage plein…) */
export const Stock = {
  lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  ecrire(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  suppr(k) { try { localStorage.removeItem(k); } catch (e) { /* rien */ } },
  json(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
};
