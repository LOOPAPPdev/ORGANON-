# Changelog do showroom

Formato: versão · data · mudança. A versão acompanha `apps/showroom/package.json`.

## 0.2.0 · 2026-12-23

**Novo**

- `SegmentedControl`: `kind="choice"` para escolher um valor sem painel. O padrão continua `tabs`.
- Stories `Escolha` (SegmentedControl) e `Estreita` (Table).

**Corrigido**

- A11Y-1: texto sobre a rampa azul legível no tema escuro. O tema claro não mudou.
- A11Y-2: Planilha e Modelo não anunciam mais painel inexistente.
- A11Y-3: nome acessível do diagrama contém o texto visível.
- A11Y-4: `Table` recebe foco quando rola para o lado.

## 0.1.0 · 2026-12-23

**Novo**

- Showroom em Storybook com 12 seções, em `apps/showroom`.
- Uma story ou mais para cada componente exportado por `@organon/ui`.
- Doze receitas de template e doze padrões.
- Page Storyboard com as telas reais de `apps/web` e dados fictícios.
- Catálogo gerado do código: inventário, dependências e matriz de rotas.
- Auditoria (`AUDIT.md`) e índice visual (`VISUAL-INDEX.md`).
- Testes de renderização, interação, axe e rolagem horizontal.
- Governança do Claude Code: regras, skills e um hook.

**Sem mudança**

- Tokens, temas e componentes existentes.
