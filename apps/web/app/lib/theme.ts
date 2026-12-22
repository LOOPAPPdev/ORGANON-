/**
 * Tema: "sistema" (padrão, segue prefers-color-scheme — Apple HIG), "claro" ou "escuro".
 * A escolha fica em localStorage e vira `data-theme` no <html>; sem escolha, o CSS do DS segue o SO.
 */
export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_KEY = 'organon-theme';

/** Densidade (GRID-1): vira `data-density` no <html>. */
export type DensityChoice = 'comfortable' | 'compact';
export const DENSITY_KEY = 'organon-density';

/** Primeiros passos dispensados: some antes da pintura, sem salto de layout. */
export const START_KEY = 'organon-start';

/** Roda no <head> antes da pintura, para não piscar o tema errado. */
export const THEME_BOOT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('${DENSITY_KEY}')==='compact')document.documentElement.dataset.density='compact';if(/"skipped":true/.test(localStorage.getItem('${START_KEY}')||''))document.documentElement.dataset.start='off'}catch(e){}`;

export function readTheme(): ThemeChoice {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : 'system';
  } catch {
    return 'system';
  }
}

export function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* modo privado: vale só nesta página */
  }
}

export function readDensity(): DensityChoice {
  try {
    return localStorage.getItem(DENSITY_KEY) === 'compact' ? 'compact' : 'comfortable';
  } catch {
    return 'comfortable';
  }
}

export function applyDensity(choice: DensityChoice) {
  const root = document.documentElement;
  if (choice === 'compact') root.dataset.density = 'compact';
  else delete root.dataset.density;
  try {
    localStorage.setItem(DENSITY_KEY, choice);
  } catch {
    /* modo privado: vale só nesta página */
  }
}
