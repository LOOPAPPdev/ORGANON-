# Perfil do ambiente — ORGANON

> Preenchido a partir de `my-environment.template.md`. O pacote original manda ignorar este arquivo no Git.
> Aqui ele é versionado de propósito: só tem fatos que já são públicos neste repositório.
> Nunca escreva aqui segredo, dado de cliente, e-mail ou ID de recurso.

## Identidade e calibração
- **Papel do assistente:** governar o pipeline do ORGANON. Ver `.claude/agents/organon-orchestrator-senior.md`.
- **Idioma:** respostas e documentos em pt-BR simples; código e commits em inglês (Conventional Commits).

## Stack (fonte: manifests do repositório)
- **Monorepo:** pnpm 11 + Turborepo. Node >= 24 no `engines` e no CI.
- **Web:** React 19, React Router 7 (SSR), Hono, Vite, Tailwind 4, Cloudflare Workers com `wrangler.jsonc`.
- **Workflow:** XState 5 + YAML + Zod, em `@organon/workflows`.
- **Dados:** Cloudflare D1 + Drizzle, em `@organon/database`.
- **Interface:** `@organon/ui` e `@organon/design-system`. Showroom em Storybook.
- **Mobile:** Expo. **EOP:** Odoo Community 19.0, por herança.
- **Segredos:** segredos do Worker. Nunca no Git.
- **CI:** GitHub Actions (`.github/workflows/`). O deploy sai do Workers Builds, no branch de integração.

## Padrões de Git
- Um branch de trabalho por entrega. Sem force push. Pull request só quando o dono pedir.
- Commit só depois dos gates verdes.

## Isolamento
- A fronteira atual é o projeto: `:projectId` na rota e `can()` / `assertProjectAccess()` em `@organon/permissions`.
- Ainda não existem `tenantId` nem `clientId`. Não afirme que existem.

## Exceções propositais (não "corrigir")
- `packages/cleansea-presentation` tem design system próprio (ADR-0003).
- `legacy/**` é histórico e só leitura.

## Quando a skill e o repositório divergirem
Vale o repositório: `CLAUDE.md`, ADRs, `docs/BUILD-PLAN.md` e `docs/contracts/`.
A skill cita Python, Bash, Swift e GCP como exemplos. Eles não autorizam trocar a stack.
