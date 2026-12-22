# ADR-0003 — Apresentação CleanSea usa o design system próprio do clema

- **Estado:** aceito
- **Data:** 2026-12-21
- **Quem decidiu:** o dono do produto, por mensagem nesta sessão ("Apresentação clean sea deve ter esses tokens exatos com pacote próprio, basta clonar"). O agente só registra.
- **Altera:** ADR-0001 só para `/apresentacao/*`. O resto do ORGANON continua com `@organon/design-system` como fonte visual única.

## Contexto
A versão anterior refez a apresentação CLEMA sobre `@organon/ui`. O resultado não ficou igual ao protótipo publicado em `clema` (cores, tipografia, componentes).

## Decisão
- `/apresentacao/*` MUST ser o clone do protótipo `clema`, com os mesmos arquivos byte a byte.
- O clone fica no pacote `packages/cleansea-presentation`. Os tokens dele (`_ds_bundle.css`) MUST NOT ser convertidos para `@organon/design-system`.
- O build só pode mudar duas coisas: os caminhos (`/` → `/apresentacao/`, `/apresentacao` → `/apresentacao/guiada`, `/roteiro` → `/apresentacao/roteiro`, `/app` → `/apresentacao/app`) e o aviso "SIMULADO" + `noindex`, iguais aos do Worker `clema`.
- `src/SOURCE.json` guarda o commit de origem e o sha256 de cada arquivo. O teste do pacote falha se um arquivo mudar.

| Rota | Origem no clema |
|---|---|
| `/apresentacao/` | `/` (painel) |
| `/apresentacao/guiada` | `/apresentacao` |
| `/apresentacao/roteiro` | `/roteiro` |
| `/apresentacao/app` | `/app` (`Cleansea App.dc.html`) |

## Consequências
- As rotas React de `apps/web/app/routes/apresentacao` foram removidas. As páginas são assets estáticos (`apps/web/public/apresentacao/`, gerado no build, fora do Git).
- O `ds:gate` não verifica a cópia gerada. O pacote tem o seu próprio design system.
- **Dívida herdada do clema (fato, medido pelo axe no e2e):** `color-contrast` e `label` com impacto sério. O e2e pula o axe nessas 4 rotas. Corrigir exige mudar o protótipo de origem e clonar de novo.
- O protótipo carrega o Leaflet de `unpkg.com` e o clima de `open-meteo.com` em tempo de execução, como no clema.
- Atualizar: copiar de novo os arquivos da origem, regenerar `SOURCE.json` e rodar `pnpm --filter @organon/cleansea-presentation test`.

## Emenda 2026-12-22 — camada de acessibilidade
**Decisão (dono, "Corrija os 16"):** WCAG 2.1 AA vale mais que a fidelidade byte a byte da **saída**. O `src/` continua idêntico ao clema (sha256); o `build.mjs` aplica uma camada pequena e documentada:

| Correção | Onde | Critério |
|---|---|---|
| Aviso vira `<aside aria-label>`; links com 44 px | todas as páginas | região (best practice), 2.5.8 / HIG |
| `.tag`, `.main p`, links e `.who` com azul mais escuro | hub, roteiro | 1.4.3 |
| Cor do ato "Inteligência e fecho" #2f8f9d → #23707b | hub, roteiro | 1.4.3 |
| Botão de play #0062c4 | guiada | 1.4.3 |
| Etapas sem `aria-label` divergente | hub | 2.5.3 |
| `<html lang="pt-BR">` e `<title>` | protótipo | 3.1.1, 2.4.2 |

**Fato (axe local, 2026-12-22):** `/apresentacao/`, `/guiada` e `/roteiro` sem violações A/AA. **Dívida que resta:** o protótipo `/apresentacao/app` liga `aria-selected`/`aria-pressed` como texto `{{ … }}` no motor de templates da origem (crítico no axe); corrigir exige mudar a origem. O e2e roda o axe nas três páginas e pula só o protótipo.
