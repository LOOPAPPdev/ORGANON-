# Tooltip

**Fonte:** `src/components/Tooltip.tsx`

Ajuda contextual curta sobre um controle.

## Variantes
`side`: `top` · `bottom`

## Props
`content` · `children` (um elemento focável) · `side`

## Estados
fechado · aberto (hover/foco)

## Acessibilidade
`role=tooltip` ligado por `aria-describedby`; abre em hover **e** foco; fecha em blur, saída do ponteiro e Esc (WCAG 1.4.13).

## Do
O gatilho tem nome próprio; o tooltip só descreve.

## Don't
Não ponha ações ou links dentro. Não esconda informação essencial.
