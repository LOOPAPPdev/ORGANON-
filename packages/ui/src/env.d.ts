// Os apps consumidores usam Vite; DEV liga avisos de desenvolvimento nas primitivas.
interface ImportMeta {
  readonly env: { readonly DEV: boolean };
}

// Ativos de imagem importados pelo Vite (ex.: @organon/design-system/brand/*.png).
declare module '*.png' {
  const src: string;
  export default src;
}
