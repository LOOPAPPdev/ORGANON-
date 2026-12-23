---
paths:
  - "apps/showroom/**"
  - "tests/showroom/**"
---
# Showroom (`apps/showroom`)

- Documente o código real. Não desenhe tela estática nem copie componente para cá.
- Dados sempre fictícios, em `src/fixtures`. Nenhum dado de cliente.
- `src/generated/**`, `INVENTORY.md` e `ROUTE-MATRIX.md` são gerados: rode `pnpm showroom:catalog`.
- A story declara `title` literal e `parameters.components`. O catálogo lê os dois.
- Defeito achado aqui não é escondido: corrija na origem ou registre em `KNOWN` (`tests/showroom/showroom.spec.ts`) e na auditoria.
- Texto em pt-BR; código e commits em inglês.
