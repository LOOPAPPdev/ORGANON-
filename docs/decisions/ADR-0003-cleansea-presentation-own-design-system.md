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
- **Dívida herdada do clema (fato, medido pelo axe no e2e):** `color-contrast` e `label` com impacto sério. O e2e pula o axe nessas 4 rotas. Corrigir exige mudar o protótipo de origem e clonar de novo. **Superado pela emenda de 2026-12-22 (abaixo).**
- O protótipo carrega o Leaflet de `unpkg.com` e o clima de `open-meteo.com` em tempo de execução, como no clema.
- Atualizar: copiar de novo os arquivos da origem, regenerar `SOURCE.json` e rodar `pnpm --filter @organon/cleansea-presentation test`.

## Emenda 2026-12-22 — camada de acessibilidade
**Decisão (dono, "Corrija os 16"):** WCAG 2.1 AA vale mais que a fidelidade byte a byte da **saída**. O `src/` continua idêntico ao clema (sha256); o `build.mjs` aplica uma camada pequena e documentada:

| Correção | Onde | Critério |
|---|---|---|
| Aviso vira `<aside aria-label>`; links com 44 px | todas as páginas | região (best practice), 2.5.8 / HIG |
| `.tag`, `.main p`, links e `.who` com azul mais escuro | hub, roteiro | 1.4.3 |
| Cor do ato "Inteligência e fecho" #2f8f9d → #23707b | hub, roteiro | 1.4.3 |
| Etapas sem `aria-label` divergente | hub, guiada | 2.5.3 |
| `<html lang="pt-BR">` e `<title>` | protótipo | 3.1.1, 2.4.2 |
| Botões principais `.b.pri` (play e iniciar) #0062c4 | guiada | 1.4.3 |
| `#intro` vira região com nome | guiada | região (best practice) |
| Chip "info" do rastreio mais escuro; links no texto com sublinhado | protótipo | 1.4.3, 1.4.1 |
| Mapas `role="img"` com controles dentro viram `region` | protótipo | 4.1.2 |
| `role="main"`; tabela de permissões rolável pelo teclado | protótipo | landmark, 2.1.1 |
| Etiqueta "AO VIVO" do clima: verde sobre verde claro, 3,6:1 → verde misturado à cor do texto (2026-12-23) | Protótipo (`/app`) | 1.4.3 |

**Fato (axe, 2026-12-22, 1440 px e iPhone 14, estado inicial de cada página):** hub, guiada, roteiro e protótipo sem violações A/AA. No protótipo resta um aviso de boa prática: falta `<h1>`.
**Correção de registro:** a versão anterior desta emenda citava uma "dívida de ARIA do motor de templates". Era falso: o `unpkg.com` estava bloqueado no ambiente de teste e o protótipo não tinha carregado. Com React, Babel e Leaflet das mesmas versões, essa falha não existe.
**Limite:** as telas internas do protótipo (após escolher o papel) não foram auditadas.
**Risco (origem):** o protótipo depende do `unpkg.com`; sem essa rede, ele não abre.
