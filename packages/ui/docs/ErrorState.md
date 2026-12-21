# ErrorState

**Fonte:** `src/components/EmptyState.tsx`

Erro (SOT §4.3 `erro`): preenchimento ink + ícone "!" + texto, com retry.

## Variantes
com/sem retry; `detail` técnico opcional

## Props
`title` · `description?` · `onRetry?` · `retryLabel?` · `detail?`

## Estados
erro (`data-state=error`)

## Acessibilidade
`role=alert` (anunciado ao aparecer). Estado por forma + ícone + texto.

## Do
Diga o que falhou e o que fazer.

## Don't
Não culpe o usuário. Não use só cor.
