# Tabs

**Fonte:** `src/components/Tabs.tsx`

Abas: alias semântico de `SegmentedControl` com `tablist` + `tabpanel`.

## Variantes
com conteúdo (`items[].content`) ou só a barra (painel via `TabPanel` com o mesmo `idBase`)

## Props
`items` · `value` · `onChange` · `label` · `idBase?`

## Estados
default · selecionada (superfície + texto action) · foco

## Acessibilidade
←/→/Home/End; `aria-controls`/`aria-labelledby` ligados; painel focável.

## Do
Use para alternar visões do mesmo conteúdo.

## Don't
Não use como navegação entre rotas (use links).
