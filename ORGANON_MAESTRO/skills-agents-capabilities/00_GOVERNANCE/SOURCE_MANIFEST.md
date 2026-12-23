# Manifesto de origem

| Campo | Valor |
|---|---|
| Repositório | https://github.com/anthropics/knowledge-work-plugins.git |
| Branch | `main` |
| Commit | `cda82fc853026cda5cfac488ea6d931cf5c89859` (2026-12-18T11:16:23-08:00) |
| Importado em | 2026-12-23T12:54:38+00:00 |
| Licença da coleção | Apache-2.0 ([LICENSE](UPSTREAM_ROOT/LICENSE)). Quatro plugins de parceiros usam MIT |
| Destino | `ORGANON_MAESTRO/skills-agents-capabilities/` |

```mermaid
flowchart LR
  A["anthropics/knowledge-work-plugins"] -->|"cópia byte a byte"| B["01–12: categorias pedidas"]
  A -->|"cópia byte a byte"| C["13–18: demais plugins"]
  A -->|"arquivos da raiz"| D["00_GOVERNANCE/UPSTREAM_ROOT"]
  D -->|"caminhos ajustados"| E["README.md e .claude-plugin/marketplace.json"]
```

## Plugins (22)

A Fase 2 renomeia pastas. Os caminhos em `IMPORT_INVENTORY.json` são os da importação (commit `699b909`); os nomes atuais estão em [TRANSLATION_MANIFEST.md](TRANSLATION_MANIFEST.md).

Total: 1288 arquivos, 256 skills, 15 comandos, 5 agentes.
Os 1288 arquivos incluem 10 da raiz da origem, guardados em `UPSTREAM_ROOT`.
"(raiz)" indica que o plugin não tem LICENSE próprio e segue a licença da coleção.

| Destino | Origem | Versão | Arquivos | Skills | Comandos | Agentes | Conectores | Licença |
|---|---|---|---|---|---|---|---|---|
| [`01_CUSTOMER_SUPPORT`](../01_CUSTOMER_SUPPORT) | `customer-support` | 1.3.0 | 10 | 5 | 0 | 0 | 8 | Apache-2.0 |
| [`02_DATA`](../02_DATA) | `data` | 1.1.1 | 20 | 10 | 0 | 0 | 8 | Apache-2.0 |
| [`03_DESIGN`](../03_DESIGN) | `design` | 1.2.0 | 11 | 7 | 0 | 0 | 9 | Apache-2.0 (raiz) |
| [`04_ENGINEERING`](../04_ENGINEERING) | `engineering` | 1.2.1 | 14 | 10 | 0 | 0 | 10 | Apache-2.0 (raiz) |
| [`05_FINANCE`](../05_FINANCE) | `finance` | 1.3.0 | 13 | 8 | 0 | 0 | 6 | Apache-2.0 |
| [`06_HR`](../06_HR) | `human-resources` | 1.3.0 | 13 | 9 | 0 | 0 | 5 | Apache-2.0 (raiz) |
| [`07_LEGAL`](../07_LEGAL) | `legal` | 1.3.0 | 14 | 9 | 0 | 0 | 7 | Apache-2.0 |
| [`08_MARKETING`](../08_MARKETING) | `marketing` | 1.2.0 | 13 | 8 | 0 | 0 | 13 | Apache-2.0 |
| [`09_OPERATIONS`](../09_OPERATIONS) | `operations` | 1.3.0 | 13 | 9 | 0 | 0 | 6 | Apache-2.0 (raiz) |
| [`10_PRODUCT`](../10_PRODUCT) | `product-management` | 1.2.0 | 14 | 8 | 1 | 0 | 16 | Apache-2.0 |
| [`11_SALES`](../11_SALES) | `sales` | 2.1.0 | 41 | 36 | 0 | 0 | 23 | Apache-2.0 |
| [`12_PEQUENOS_NEGOCIOS`](../12_PEQUENOS_NEGOCIOS) | `small-business` | 1.35.4 | 214 | 44 | 0 | 0 | 35 | Apache-2.0 (raiz) |
| [`13_BIO_RESEARCH`](../13_BIO_RESEARCH) | `bio-research` | 1.2.0 | 78 | 6 | 0 | 0 | 11 | Apache-2.0 |
| [`14_COWORK_PLUGIN_MANAGEMENT`](../14_COWORK_PLUGIN_MANAGEMENT) | `cowork-plugin-management` | 0.2.2 | 10 | 2 | 0 | 0 | 0 | Apache-2.0 |
| [`15_ENTERPRISE_SEARCH`](../15_ENTERPRISE_SEARCH) | `enterprise-search` | 1.3.0 | 10 | 5 | 0 | 0 | 7 | Apache-2.0 |
| [`16_PDF_VIEWER`](../16_PDF_VIEWER) | `pdf-viewer` | 0.2.0 | 10 | 1 | 4 | 0 | 1 | Apache-2.0 |
| [`17_PRODUCTIVITY`](../17_PRODUCTIVITY) | `productivity` | 1.3.1 | 10 | 4 | 0 | 0 | 9 | Apache-2.0 |
| [`18_PARTNER_BUILT/apollo`](../18_PARTNER_BUILT/apollo) | `partner-built/apollo` | 0.1.0 | 7 | 3 | 0 | 0 | 1 | MIT |
| [`18_PARTNER_BUILT/brand-voice`](../18_PARTNER_BUILT/brand-voice) | `partner-built/brand-voice` | 1.1.0 | 23 | 3 | 3 | 5 | 6 | MIT |
| [`18_PARTNER_BUILT/common-room`](../18_PARTNER_BUILT/common-room) | `partner-built/common-room` | 1.1.4 | 26 | 10 | 2 | 0 | 1 | Apache-2.0 |
| [`18_PARTNER_BUILT/slack`](../18_PARTNER_BUILT/slack) | `partner-built/slack` | 1.0.0 | 12 | 2 | 5 | 0 | 1 | MIT |
| [`18_PARTNER_BUILT/zoom-plugin`](../18_PARTNER_BUILT/zoom-plugin) | `partner-built/zoom-plugin` | 1.1.0 | 702 | 57 | 0 | 0 | 3 | MIT |

## Dependências

"Sem endereço" são conectores que a origem declara sem URL. O usuário precisa conectá-los.

| Plugin | Conectores MCP | Sem endereço | Pacotes |
|---|---|---|---|
| `customer-support` | atlassian, gmail, google calendar, guru, hubspot, intercom, notion, slack | gmail, google calendar | — |
| `data` | amplitude, amplitude-eu, atlassian, bigquery, databricks, definite, hex, snowflake | databricks, definite, snowflake | — |
| `design` | asana, atlassian, figma, gmail, google calendar, intercom, linear, notion, slack | gmail, google calendar | — |
| `engineering` | asana, atlassian, datadog, github, gmail, google calendar, linear, notion, pagerduty, slack | gmail, google calendar | — |
| `finance` | bigquery, databricks, gmail, google calendar, slack, snowflake | databricks, gmail, google calendar, snowflake | — |
| `human-resources` | atlassian, gmail, google calendar, notion, slack | gmail, google calendar | — |
| `legal` | atlassian, box, docusign, egnyte, gmail, google calendar, slack | gmail, google calendar | — |
| `marketing` | ahrefs, amplitude, amplitude-eu, canva, figma, gmail, google calendar, hubspot, klaviyo, notion, similarweb, slack, supermetrics | gmail, google calendar | — |
| `operations` | asana, atlassian, gmail, google calendar, notion, slack | gmail, google calendar | — |
| `product-management` | amplitude, amplitude-eu, asana, atlassian, clickup, figma, fireflies, gmail, google calendar, intercom, linear, monday, notion, pendo, similarweb, slack | gmail, google calendar | — |
| `sales` | apollo, atlassian, calendly, clay, close, crunchbase, fireflies, gmail, gong, google calendar, google drive, hubspot, lusha, microsoft-365, monday, notion, otter-ai, outreach, salesforce, similarweb, slack, zoom, zoominfo | gmail, google calendar, google drive | — |
| `small-business` | airwallex, apollo-io, atlassian, canva, clay, docusign, emergent, expensify, gmail, google-calendar, google-drive, gusto, hubspot, intuit-mailchimp, intuit-quickbooks, monday-com, myob, notion, paypal, ramp, ringex-chat, shopify, slack, square, stripe, tiktok, trello, wix, xero, zapier, zoho-books, zoho-crm, zoho-desk, zoho-projects, zoom | — | — |
| `bio-research` | benchling, biorender, biorxiv, c-trials, chembl, consensus, ot, owkin, pubmed, synapse, wiley | benchling | `skills/instrument-data-to-allotrope/requirements.txt` |
| `cowork-plugin-management` | — | — | — |
| `enterprise-search` | asana, atlassian, gmail, google calendar, guru, notion, slack | gmail, google calendar | — |
| `pdf-viewer` | pdf | — | — |
| `productivity` | asana, atlassian, clickup, gmail, google calendar, linear, monday, notion, slack | gmail, google calendar | — |
| `apollo` | apollo | — | — |
| `brand-voice` | atlassian, box, figma, gong, granola, notion | — | — |
| `common-room` | common-room | — | — |
| `slack-by-salesforce` | slack | — | — |
| `zoom-plugin` | zoom-docs-mcp, zoom-mcp, zoom-whiteboard-mcp | — | — |

## Arquivos derivados

Estes dois arquivos não são cópias. As versões originais estão em `UPSTREAM_ROOT`.

| Arquivo | Mudança |
|---|---|
| `README.md` | 11 links apontam para as pastas numeradas |
| `.claude-plugin/marketplace.json` | Nome `organon-maestro`, owner `ORGANON_MAESTRO`, descrição e 22 caminhos locais novos. Sem a entrada `claude-for-financial-advisors` |

## Fora da cópia

O marketplace original lista 123 plugins: 22 têm arquivos neste repositório e 101 são ponteiros para repositórios de terceiros.
O código desses 101 **não** foi importado. O marketplace derivado mantém 100 ponteiros; o Claude Code reserva o nome do que saiu à Anthropic.
