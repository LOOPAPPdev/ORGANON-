/**
 * Tema: "sistema" (padrão, segue prefers-color-scheme — Apple HIG), "claro" ou "escuro".
 * A escolha fica em localStorage e vira `data-theme` no <html>; sem escolha, o CSS do DS segue o SO.
 */
export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_KEY = 'organon-theme';

/** Roda no <head> antes da pintura, para não piscar o tema errado. */
export const THEME_BOOT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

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
