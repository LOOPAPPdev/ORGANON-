# Motion

Fonte: CLAUDE.md do SOT §4.6 e §8 · tokens: `tokens/motion.json`.

- Durações: `--dur-fast` 150 · `--dur-base` 300 · `--dur-slow` 500 ms. Easing: `--ease-standard` `cubic-bezier(.2,0,0,1)`, `--ease-decel` `(0,0,0,1)`, `--ease-emphasized` `(.3,0,0,1.15)`.
- Motion só comunica mudança de estado; nada de animação sem evento. Resposta a input < 400 ms.
- `prefers-reduced-motion: reduce` zera as durações (`0.01ms`) e a base global corta animações e transições.
- TS: `dur` (segundos) e `ease` (arrays) em `@organon/design-system/tokens`. RN: `motion.duration` em ms.
- O drawer do CLEMA usa 240 ms: no ORGANON use `--dur-base` (300) com `--ease-standard`.
