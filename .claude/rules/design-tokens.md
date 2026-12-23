---
paths:
  - "packages/design-system/**"
---
# Tokens (`@organon/design-system`)

- Edite `tokens/*.json` e `themes/*.json`. Nunca edite `src/generated/**` nem `TOKENS.md`: rode o build do pacote.
- Token novo ou valor novo exige `level`, `source` e `decision`. Só uma pessoa aprova o nível `aprovado`.
- Mudança de valor é mudança de identidade: apresente o antes e o depois e espere a decisão do dono.
- Depois de mudar: `pnpm --filter @organon/design-system test`, `pnpm propagation` e `pnpm showroom:test`.
