/* Agrandissement plein écran d'une illustration : clic → l'image occupe tout l'écran
   (fond sombre), nouveau clic / Échap → retour à l'affichage initial.
   Implémentation sans composant (overlay ajouté au <body>) pour servir toutes les pages :
   écran public, boîtier de vote, console, relecture, aperçu. Styles dans app.css (.img-zoom-*). */
let overlay = null;

export function closeZoom() {
  if (!overlay) return;
  overlay.remove();
  overlay = null;
  document.removeEventListener('keydown', onKey);
}
function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeZoom(); } }

export function zoom(src, alt = '') {
  if (overlay) { closeZoom(); return; }
  overlay = document.createElement('div');
  overlay.className = 'img-zoom-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', alt || 'image');
  const img = document.createElement('img');
  img.src = src; img.alt = alt;
  overlay.appendChild(img);
  const hint = document.createElement('div');
  hint.className = 'img-zoom-close';
  hint.textContent = '✕';
  overlay.appendChild(hint);
  overlay.addEventListener('click', closeZoom);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

/* Action Svelte : use:zoomable — rend l'image cliquable (et accessible au clavier). */
export function zoomable(node) {
  node.classList.add('zoomable');
  node.setAttribute('tabindex', '0');
  node.setAttribute('role', 'button');
  const open = (e) => { e.stopPropagation(); e.preventDefault(); zoom(node.currentSrc || node.src, node.alt); };
  const key = (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); };
  node.addEventListener('click', open);
  node.addEventListener('keydown', key);
  return { destroy() { node.removeEventListener('click', open); node.removeEventListener('keydown', key); } };
}
