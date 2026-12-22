// Os apps consumidores usam Vite; DEV liga avisos de desenvolvimento nas primitivas.
interface ImportMeta {
  readonly env: { readonly DEV: boolean };
}

// Ativos de imagem importados pelo Vite (ex.: @organon/design-system/brand/*.png).
declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

// Sprite de ilustrações: URL de arquivo (sem data URI, que <use href> não aceita).
declare module '*?no-inline' {
  const src: string;
  export default src;
}
