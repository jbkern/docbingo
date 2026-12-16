/* Sélection manuelle de questions transmise de la banque (Questions) à l'écran « Nouvelle session ».
   Gardée en mémoire et consommée une seule fois : ouvrir « Nouvelle session » par un autre chemin,
   ou recharger la page, repart d'une session normale (aléatoire ou par thème). */
let pending = null;
export function setSessionSelection(ids) { pending = ids && ids.length ? [...ids] : null; }
export function takeSessionSelection() { const p = pending; pending = null; return p; }

/* « Modifier la sélection » depuis « Nouvelle session » : la banque recoche ces questions à son ouverture. */
let restore = null;
export function keepSelectionForEdit(ids) { restore = ids && ids.length ? [...ids] : null; }
export function takeSelectionForEdit() { const r = restore; restore = null; return r; }
