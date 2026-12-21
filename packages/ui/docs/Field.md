# Field

**Fonte:** `src/components/Field.tsx`

Formulários: `Field` (rótulo + controle + ajuda/erro) e os controles `Select`, `Textarea`, `Switch` com pele Field Muse.

## Variantes
`Select`/`Textarea` com `size` md/lg; `Switch` com `stateLabels`

## Props
`Field`: `label` · `hint` · `error` · `required` · `hideLabel` · `children` (elemento ou render-prop `(control) => …`). `Select`: `options` · `placeholder`. `Switch`: `checked` · `onCheckedChange` · `label` · `stateLabels`

## Estados
default · hover · focus (anel action) · error (anel ink + ícone + texto) · disabled · `Switch` on/off (knob + ✓ + texto)

## Acessibilidade
`Field` injeta `id`, `aria-describedby`, `aria-invalid`, `required`. `Select` é nativo. `Switch` = `role=switch` + `aria-checked`, alvo ≥ 44.

## Do
Para inputs de texto simples prefira `Input` (primitiva).

## Don't
Não indique erro só por cor. Não use `Switch` para ações que precisam confirmar.
