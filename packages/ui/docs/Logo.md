# Logo

**Fonte:** `src/components/Logo.tsx` · vetor `WORDMARK` em `@organon/design-system/brand` (BRAND-1).

O logo é **só o escrito** ÓRGANON, na letra própria da marca, em SVG inline. POLIS, ABAP e EOP são subprodutos: o nome deles entra ao lado, na fonte da interface.

## Tamanhos
`sm` 16 (rodapé) · `md` 20 (toolbar) · `lg` 28 (login) · `xl` 48 (hero). A largura segue a proporção 7,2 : 1.

## Props
`size?` · `label?` (`''` = decorativo) · `className?`

## Estados
Estático. A cor vem de `--color-brand-wordmark` e clareia no tema escuro.

## Acessibilidade
`role="img"` com nome "ÓRGANON". Use `label=""` quando o link ou o texto ao lado já diz o nome.

## Do
Deixe em volta um respiro mínimo de metade da altura.

## Don't
Não ponha caixa, fundo ou símbolo. Não estique. Não escreva o nome com outra fonte no lugar do logo.
