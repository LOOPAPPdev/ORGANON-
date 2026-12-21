/**
 * Handle das rotas POLIS para o layout do shell (`app/layouts/app-layout.tsx`).
 * - `chrome: 'none'`: Landing e Workspace têm topo/rodapé próprios (SOT: uma tela), sem header/nav do shell.
 * - `bleed: true`: o layout deve passar `<AppShell bleed>` (sem padding no <main>). Leitura pedida ao shell:
 *   `useMatches().some((m) => m.handle?.bleed)`.
 */
export const POLIS_FULLSCREEN = { chrome: 'none', bleed: true } as const;
