# AppShell

**Fonte:** `src/layouts/AppShell.tsx`

Layout global web (SOT Workspace): header · nav · main · aside · footer.

## Variantes
com/sem `nav` (rail ≥ lg), com/sem `aside` (≈30% ≥ xl)

## Props
`header` · `nav` · `navLabel` · `aside` · `asideLabel` · `footer` · `children` · `mainId` · `skipLabel`

## Estados
responsivo: coluna única < lg; rail + main ≥ lg; main 70 / aside 30 ≥ xl (altura da janela)

## Acessibilidade
Landmarks nativos (`banner`, `navigation`, `main`, `complementary`, `contentinfo`), skip link para `#mainId`.

## Do
O app passa a marca e o menu; o shell não conhece rotas.

## Don't
Não declare cores/medidas no app para ajustar o shell: peça ao ui-builder.
