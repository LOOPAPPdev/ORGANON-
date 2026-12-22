# ADR-0004 — ORGANON EOP sobre o Odoo Community 19.0

- **Estado:** aceito
- **Data:** 2026-12-22
- **Quem decidiu:** o dono do produto, por mensagem nesta sessão ("está aprovado"). O agente só registra.
- **Altera:** nada do ADR-0001. O tema Odoo consome `@organon/design-system`.

## Contexto
O dono quer usar o Odoo Community (LGPL-3) como infraestrutura empresarial e construir a própria plataforma sobre ele, com identidade e módulos próprios, sem perder as atualizações do core.

## Decisão
- O core MUST ficar fora do Git (`odoo-eop/.core/`), fixado por commit em `odoo-eop/CORE.lock`.
- O core MUST NOT ser editado. `core.sh fetch` recusa um core com alterações.
- Todo código próprio MUST ficar em `odoo-eop/addons/eop_*` e estender o core só por `_inherit`, `inherit_id` (XPath) e `patch()` JS.
- As cores, raios e fontes do Odoo MUST vir de `packages/design-system` via `odoo-eop/scripts/sync-ds.mjs`. O SCSS gerado é gitignored; o SCSS versionado não tem hex nem px.
- As regras de governança do ABAP valem no Odoo: conta **Agent (MCP/API)** não exclui projeto nem marca tarefa *Done*; projeto novo nasce com visibilidade `followers` (isolamento por projeto).

## Consequências
- `core.sh upgrade` move o pin e roda `test.sh`. WHEN um teste falha THEN o pin novo não deve ir para commit.
- A UI do Odoo (OWL) é uma segunda superfície, separada de `apps/web` (React Router). Integração entre as duas: pendente (hipótese: `@organon/auth` como provedor OAuth para `auth_oauth`).
- Módulos Enterprise (Documents, Helpdesk, Knowledge) não existem no Community.

## Hospedagem na Cloudflare (proposta, não decidida)
Fato: o Odoo é um processo Python de longa duração com PostgreSQL. Ele não roda dentro de um Worker.

```mermaid
flowchart LR
  U[Navegador] --> W["Worker (rota erp.*)<br/>Access, cache de /web/assets"]
  W --> DO[Durable Object 'odoo-main']
  DO --> C["Cloudflare Container<br/>odoo-bin + addons eop_*"]
  C -->|TCP + TLS| PG[("PostgreSQL gerenciado<br/>externo")]
  C -->|FUSE ou S3| R2[(R2: filestore)]
```

| Peça do Odoo | Onde roda | Observação |
|---|---|---|
| `odoo-bin` (HTTP, websocket, cron) | Cloudflare Container (limite padrão: 8 vCPU, 24 GiB, 40 GB) | Uma instância. Sem timeout de inatividade, porque o cron interno precisa ficar ativo |
| Banco | PostgreSQL externo (ex.: PlanetScale Postgres, Neon) | A Cloudflare não hospeda PostgreSQL. Hyperdrive serve Workers, não o container |
| Anexos (filestore) | R2 por FUSE, ou `ir_attachment.location = db` | O disco do container é efêmero |
| Sessões | Banco ou R2 | Sem isso, reiniciar o container desloga os usuários |
| Borda | Worker + Cloudflare Access | Login de equipe, cache e roteamento |

Fontes: developers.cloudflare.com/containers (limites, FAQ de disco efêmero, montagem do R2 por FUSE, exemplo de websocket).

## Pendências
- Escolher o provedor de PostgreSQL.
- Escolher o filestore: R2 por FUSE ou anexos no banco.
- Confirmar o significado de "EOP".
