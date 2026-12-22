# Mapa de reuso — o que o EOP herda do Odoo Community

Fonte: `inventory/modules.json` (674 módulos, todos LGPL-3). "Usado por" = módulos do core que dependem dele.

```mermaid
flowchart TB
  subgraph EOP["ORGANON EOP (addons/ — nosso código)"]
    T[eop_theme] --> C[eop_core] --> P[eop_project]
  end
  subgraph CORE["Odoo Community 19.0 (.core/ — só leitura)"]
    base --> web --> mail --> project
    base --> portal
    account
  end
  T -. herda templates/SCSS .-> web
  C -. herda res.users .-> base
  P -. herda project.project/task .-> project
```

| Capacidade | Módulo Community | Usado por | Uso no EOP | Status |
|---|---|---:|---|---|
| ORM, usuários, grupos, regras de acesso | `base` | 44 | Grupos EOP, conta agente | **usado** (`eop_core`) |
| Web client, assets, login | `web` | 37 | Identidade visual | **usado** (`eop_theme`) |
| Chatter, atividades, e-mail | `mail` | 43 | Trilha de auditoria | **usado** (dep. de `eop_core`) |
| Projetos e tarefas | `project` | 9 | Governança de projeto | **usado** (`eop_project`) |
| Portal do cliente | `portal` | 17 | Acesso de clientes por projeto | candidato |
| 2FA TOTP | `auth_totp` | 3 | Segurança de login | candidato |
| OAuth2 | `auth_oauth` | 0 | SSO com `@organon/auth` | candidato |
| Importação CSV/XLSX | `base_import` | 1 | Carga inicial | candidato |
| Regras de automação | `base_automation` | 1 | Fluxos sem código | candidato |
| Faturamento/contabilidade | `account` | 159 | Financeiro | candidato |
| CRM, Vendas, Compras, Estoque | `crm`, `sale_management`, `purchase`, `stock` | 15 · 9 · 7 · 12 | Operação | candidato |
| RH, apontamento de horas | `hr`, `hr_timesheet` | 18 · 5 | Esforço por projeto | candidato |
| Painéis de planilha | `spreadsheet_dashboard` | 13 | KPIs | candidato |
| Documents, Helpdesk, Knowledge | — | — | Só existem na edição **Enterprise** | **ausente** (fato) |

Regra: estender por `_inherit` e `inherit_id`; nunca copiar arquivos do core.
