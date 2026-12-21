// Os apps consumidores usam Vite; DEV liga avisos de desenvolvimento nas primitivas.
interface ImportMeta {
  readonly env: { readonly DEV: boolean };
}
