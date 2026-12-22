# Lotes de ilustração (comando_handoff_geracao_em_lote)

```text
primitives.py ─► compose_a.py (lotes 1–5) ─┐
                 compose_b.py (lotes 6–10) ┴─► build_batch.py ─► ../svg/<slug>.svg + manifest (status rascunho)
                                                                   └─► pnpm --filter @organon/design-system build (lint + sprite)
```

- Rodar: `python3 build_batch.py` (não sobrescreve SVG existente; `--force` refaz só os gerados pelos lotes).
- Estilo: colagem plana, viewBox 96, paleta `--illus-*`, filtro `rough-<slug>`, sem texto, gradiente ou imagem.
- Adaptações BR aplicadas: mapa do Brasil, Palácio do Planalto, Congresso Nacional, ônibus escolar amarelo, tucano, milho e mandioca, banana e caju, geada.
- Status: 200 `aprovado` pelo dono em 2026-12-22. Ícone novo entra como `rascunho` até aprovação de pessoa.
