# AppShell

**Fonte:** `src/layouts/AppShell.tsx`

Layout global web (SOT Workspace): header · nav · main · aside · footer.

## Variantes
com/sem `nav` (rail ≥ lg), com/sem `aside` (≈30% ≥ xl)

## Props
`header` · `nav` · `navLabel` · `aside` · `asideLabel` · `footer` · `children` · `mainId` · `skipLabel` · `bleed` (tela cheia: `<main>` sem padding, ex.: `/polis/dashboard`)

## Estados
responsivo: coluna única < lg; rail + main ≥ lg; main 70 / aside 30 ≥ xl (altura da janela)

## Acessibilidade
Landmarks nativos (`banner`, `navigation`, `main`, `complementary`, `contentinfo`), skip link para `#mainId`.

## Medidas
Só tokens: `--space-*` (header `min-h` = `--space-16`; rail `lg` = `calc(var(--space-16)*4)`, derivado, sem token próprio), `--gutter`.

## Do
O app passa a marca e o menu; o shell não conhece rotas.

## Don't
Não declare cores/medidas no app para ajustar o shell: peça ao ui-builder.
