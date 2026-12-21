# Toast

**Fonte:** `src/components/Toast.tsx`

Confirmações curtas (`ToastProvider` + `useToast()`), comportamento do handoff CLEMA.

## Variantes
tons `info` · `success` · `warning` · `danger`

## Props
`useToast().show(message, { tone, duration (s, padrão 3,2; 0 = manual), action })` → id · `dismiss(id)` · `ToastProvider max`

## Estados
visível · auto-dismiss · fechado manualmente

## Acessibilidade
Região `role=status` `aria-live=polite`; `danger` vai em `role=alert` `aria-live=assertive`. Ícone + prefixo sr-only (Sucesso/Falha…) — nunca só cor. Botão fechar 44.

## Do
Uma frase. Ação opcional (ex.: Desfazer).

## Don't
Não use para erros que exigem decisão (use `BottomSheet`/`Dialog`). Não empilhe mais de 3.
