/** Applies theme and density exactly like the app does (attributes on <html>, see apps/web/app/lib/theme.ts). */
export function applyGlobals(theme: string, density: string) {
  const html = document.documentElement;
  html.lang = 'pt-BR';
  html.dataset.theme = theme;
  if (density === 'compact') html.dataset.density = 'compact';
  else delete html.dataset.density;
}
