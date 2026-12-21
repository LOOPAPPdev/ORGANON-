# Grade, espaço e raio

Fonte: CLAUDE.md do SOT §4.6, §6 e §15.2 · tokens: `tokens/spacing.json`, `tokens/radius.json`, `tokens/breakpoints.json`.

- Espaço: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 (`--space-1…9`). Não use valores fora da escala.
- Gutter 24 (20 abaixo de 640, 64 a partir de 1024); seção 96 (64 abaixo de 768); nav 72 (56 abaixo de 768).
- Contêineres: 1200 · 720 (narrow) · 1360 (wide) · 1440 (site Muse, observado) · 1074 (mídia, observado).
- Breakpoints: sm 640 · md 768 · lg 1024 · xl 1280. Workspace: ≥1280 canvas 70% | documento 30%; <768 uma região por vez.
- Raio: pílula (999) para ação e estado; contêineres com raio grande — campo 12, painel 16, mídia 24, xl 32 (`proposto`, conferir no site Muse).
- DNA Muse: arejado, plano (hairline `--color-border` em vez de sombra), um assunto por bloco.
