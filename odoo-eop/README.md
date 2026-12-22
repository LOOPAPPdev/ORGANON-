# ORGANON EOP — plataforma própria sobre o Odoo Community

> Premissa: "EOP" = *Enterprise Operating Platform* (nome do produto; ajuste se for outro).
> Core: Odoo Community **19.0 @ `049f548ea21d`** (LGPL-3), fixado em [`CORE.lock`](CORE.lock).

## Visão geral

```mermaid
flowchart LR
  DS["packages/design-system<br/>(tokens DTCG)"] -->|sync-ds.mjs| GEN["_organon_tokens.scss<br/>(gerado, gitignored)"]
  GEN --> TH[eop_theme]
  subgraph ADDONS["odoo-eop/addons (versionado)"]
    TH --> CO[eop_core] --> PR[eop_project]
  end
  subgraph CORE[".core/odoo (fora do git, nunca editado)"]
    ODOO["odoo-bin + 674 módulos"]
  end
  ADDONS -->|_inherit / inherit_id / patch JS| CORE
  LOCK[CORE.lock] -->|core.sh fetch/upgrade| CORE
```

## Camadas e regra de atualização

| Camada | Onde | Quem edita | Atualização |
|---|---|---|---|
| Core Odoo | `.core/odoo` (gitignored) | ninguém | `scripts/core.sh upgrade` |
| Módulos EOP | `addons/eop_*` | nós | versionado neste repo |
| Identidade | `packages/design-system` | DS (ADR-0001) | `sync-ds.mjs` regenera o SCSS |

`core.sh fetch` **recusa** um core com edições locais. Assim o core sempre aceita atualização.

## Módulos EOP

| Módulo | Estende (herança) | Entrega |
|---|---|---|
| `eop_theme` | `web.layout`, `web.login_layout`, `web.brand_promotion_message`, serviço `title`, SCSS `web._assets_primary_variables` | Cores, raios, fontes e marca ORGANON no backend e no login |
| `eop_core` | `res.users` | App "ORGANON", grupos User/Manager/**Agent (MCP/API)**, flag `eop_is_agent` |
| `eop_project` | `project.project`, `project.task`, `res.partner` + views | Código de cliente único, projeto novo isolado (`followers`), agente **não** exclui projeto nem marca *Done* |

## Executar

```bash
odoo-eop/scripts/core.sh fetch
```

```bash
python3 -m venv odoo-eop/.core/venv && odoo-eop/.core/venv/bin/pip install -r odoo-eop/.core/odoo/requirements.txt
```

```bash
odoo-eop/scripts/run.sh
```

Abra http://localhost:8069 (admin / admin). Requer PostgreSQL com papel `odoo` (variáveis `PGHOST`, `PGUSER`, `PGPASSWORD`).
Python 3.13: troque `psycopg2` por `psycopg2-binary` se faltar `libpq-dev`.

## Testar e inventariar

| Comando | Faz |
|---|---|
| `scripts/test.sh` | Instala os 3 módulos num banco descartável e roda os testes (tag `eop`) |
| `scripts/inventory.sh` | Regenera `inventory/MODULES.md` e `modules.json` |
| `node scripts/sync-ds.mjs --check` | Falha se o SCSS não refletir o DS |
| `scripts/core.sh upgrade` | Move o pin para o HEAD de 19.0 e roda os testes |

## Licença

Core: LGPL-3 (Odoo S.A.). Módulos EOP: LGPL-3. Recomendação: não usar a marca "Odoo" no produto; manter `LICENSE`/`COPYRIGHT` do core na distribuição.

![Backend](docs/backend-projects.png)

![Login](docs/login.png)

Ver também: [inventário](inventory/MODULES.md) · [mapa de reuso](inventory/REUSE.md) · [ADR-0004](../docs/decisions/ADR-0004-odoo-community-eop-platform.md).
