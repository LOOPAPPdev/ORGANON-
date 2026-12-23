# Manifesto de tradução (Fase 2)

**Estado: em andamento.** Só o plugin `small-business` foi iniciado. Os outros 21 estão como na origem.

| `small-business` → `pequenos-negocios` | Total |
|---|---|
| Arquivos com identificadores migrados | 214 de 214 |
| Arquivos traduzidos por completo | 4 |
| Skills com descrição traduzida e corpo pendente | 43 |
| Arquivos com todo o texto pendente | 166 |
| Palavras traduzidas | 10659 de 214238 (5.0%) |

## Regra de nomes

- Pastas, arquivos, skills e comandos ficam em português, sem acento, começando por verbo quando possível.
- Ficam em inglês: `SKILL.md`, `README.md`, `.claude-plugin/plugin.json`, `.mcp.json`, chaves JSON e YAML, nomes de conectores, ferramentas MCP, URLs e parâmetros de API.
- As skills continuam descobertas porque `plugin.json` declara `"skills": "./habilidades/"`.

| Pasta original | Pasta atual |
|---|---|
| `skills/` | `habilidades/` |
| `reference/` | `referencias/` |
| `examples/` | `exemplos/` |
| `shared/` | `compartilhado/` |

## Skills e comandos

| Original | Português |
|---|---|
| `ad-manager` | `gerenciar-anuncios` |
| `ap-processor` | `processar-contas-a-pagar` |
| `brand-style` | `definir-estilo-da-marca` |
| `build-agent` | `criar-agente` |
| `build-connector` | `criar-conector` |
| `business-pulse` | `ver-pulso-do-negocio` |
| `call-list` | `montar-lista-de-ligacoes` |
| `canva-creator` | `criar-pecas-no-canva` |
| `cash-flow-snapshot` | `prever-fluxo-de-caixa` |
| `close-month` | `fechar-o-mes` |
| `content-strategy` | `planejar-conteudo` |
| `contract-review` | `revisar-contrato` |
| `crm-autopilot` | `manter-crm` |
| `grant-rfp-writer` | `escrever-propostas-para-editais` |
| `grow-pipeline` | `ampliar-funil-de-vendas` |
| `growth-pulse` | `ver-pulso-do-crescimento` |
| `hiring-screener` | `selecionar-candidatos` |
| `inbox-manager` | `organizar-emails` |
| `inventory-planner` | `planejar-estoque` |
| `invoice-chase` | `cobrar-faturas` |
| `job-post-builder` | `criar-vaga` |
| `lead-finder` | `encontrar-clientes` |
| `lead-triage` | `priorizar-contatos` |
| `marketing-monday` | `resumir-marketing-da-semana` |
| `monday-brief` | `resumir-a-semana` |
| `month-end-prep` | `conciliar-o-mes` |
| `outreach-composer` | `escrever-abordagem` |
| `pay-the-bills` | `pagar-contas` |
| `payroll-prep` | `preparar-folha` |
| `plan-payroll` | `planejar-folha` |
| `proposal-builder` | `criar-proposta` |
| `reactivate` | `reativar-clientes` |
| `report-builder` | `criar-relatorio` |
| `report-pack` | `entregar-relatorios` |
| `restock` | `repor-estoque` |
| `review-reputation` | `acompanhar-reputacao` |
| `seo-ai-visibility` | `melhorar-visibilidade-online` |
| `smb-onboard` | `configurar-pequeno-negocio` |
| `smb-router` | `roteador-pequenos-negocios` |
| `social-content-engine` | `produzir-conteudo-social` |
| `speed-to-lead` | `responder-contatos-rapido` |
| `tax-prep` | `preparar-impostos` |
| `tax-season-organizer` | `organizar-documentos-fiscais` |
| `ticket-deflector` | `responder-chamados` |

## Arquivos

| Origem | Atual | Estado | Observações | Validação |
|---|---|---|---|---|
| `.claude-plugin/plugin.json` | `.claude-plugin/plugin.json` | Traduzido | — | JSON e carga |
| `.mcp.json` | `.mcp.json` | Não se aplica | só nomes de conectores e URLs | JSON e carga |
| `README.md` | `README.md` | Traduzido | — | paridade estrutural |
| `shared/quickbooks-report-traps.md` | `compartilhado/armadilhas-de-relatorios-quickbooks.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/gmail-inbox-traps.md` | `compartilhado/armadilhas-do-gmail.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/absent-is-not-zero.md` | `compartilhado/ausente-nao-e-zero.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/untrusted-content.md` | `compartilhado/conteudo-nao-confiavel.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/crm-of-record.md` | `compartilhado/crm-principal.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/personal-data.md` | `compartilhado/dados-pessoais.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/artifact-style.md` | `compartilhado/estilo-do-artefato.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/document-format.md` | `compartilhado/formato-de-documento.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/connector-call-shapes.md` | `compartilhado/formatos-de-chamada.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/tenant-scope.md` | `compartilhado/limite-da-conta.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/currency-and-locale.md` | `compartilhado/moeda-e-pais.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/connector-neutrality.md` | `compartilhado/neutralidade-de-conectores.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/chain-seams.md` | `compartilhado/passagens-entre-habilidades.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/voice-profile.md` | `compartilhado/perfil-de-voz.md` | Pendente | só identificadores e caminhos migrados | links |
| `shared/reference/artifact-example.html` | `compartilhado/referencias/exemplo-de-artefato.html` | Pendente | só identificadores e caminhos migrados | links |
| `skills/review-reputation/SKILL.md` | `habilidades/acompanhar-reputacao/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/review-reputation/reference/gotchas.md` | `habilidades/acompanhar-reputacao/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/review-reputation/reference/examples/example-report.md` | `habilidades/acompanhar-reputacao/referencias/exemplos/exemplo-de-relatorio.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/review-reputation/reference/sources.md` | `habilidades/acompanhar-reputacao/referencias/fontes.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/review-reputation/reference/response-patterns.md` | `habilidades/acompanhar-reputacao/referencias/padroes-de-resposta.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/review-reputation/reference/churn-signals.md` | `habilidades/acompanhar-reputacao/referencias/sinais-de-perda-de-clientes.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grow-pipeline/SKILL.md` | `habilidades/ampliar-funil-de-vendas/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/invoice-chase/SKILL.md` | `habilidades/cobrar-faturas/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/invoice-chase/reference/tone-matching.md` | `habilidades/cobrar-faturas/referencias/ajuste-de-tom.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/invoice-chase/reference/gotchas.md` | `habilidades/cobrar-faturas/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/invoice-chase/reference/examples/firm-reminder.md` | `habilidades/cobrar-faturas/referencias/exemplos/lembrete-firme.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/invoice-chase/reference/examples/gentle-reminder.md` | `habilidades/cobrar-faturas/referencias/exemplos/lembrete-gentil.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/invoice-chase/reference/v2_sources.md` | `habilidades/cobrar-faturas/referencias/fontes-v2.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/SKILL.md` | `habilidades/conciliar-o-mes/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/month-end-prep/reference/gotchas.md` | `habilidades/conciliar-o-mes/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/quickbooks-reconcile.md` | `habilidades/conciliar-o-mes/referencias/conciliar-quickbooks.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/xero-reconcile.md` | `habilidades/conciliar-o-mes/referencias/conciliar-xero.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/zoho-books-reconcile.md` | `habilidades/conciliar-o-mes/referencias/conciliar-zoho-books.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/examples/pl-narrative.md` | `habilidades/conciliar-o-mes/referencias/exemplos/narrativa-do-resultado.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/v2_sources.md` | `habilidades/conciliar-o-mes/referencias/fontes-v2.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/close-packet-format.md` | `habilidades/conciliar-o-mes/referencias/formato-do-pacote-de-fechamento.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/month-end-prep/reference/paypal-settlements.md` | `habilidades/conciliar-o-mes/referencias/repasses-do-paypal.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/smb-onboard/SKILL.md` | `habilidades/configurar-pequeno-negocio/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/smb-onboard/reference/gotchas.md` | `habilidades/configurar-pequeno-negocio/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/smb-onboard/reference/examples/happy-path.md` | `habilidades/configurar-pequeno-negocio/referencias/exemplos/exemplo-completo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/smb-onboard/reference/onboard-checklist.md` | `habilidades/configurar-pequeno-negocio/referencias/lista-de-configuracao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/smb-onboard/reference/website-research.md` | `habilidades/configurar-pequeno-negocio/referencias/pesquisa-do-site.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-agent/SKILL.md` | `habilidades/criar-agente/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/build-agent/reference/gotchas.md` | `habilidades/criar-agente/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-agent/reference/capture.md` | `habilidades/criar-agente/referencias/captura-da-rotina.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-agent/reference/skill_authoring.md` | `habilidades/criar-agente/referencias/escrever-habilidade.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-connector/SKILL.md` | `habilidades/criar-conector/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/build-connector/reference/gotchas.md` | `habilidades/criar-conector/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-connector/reference/paths.md` | `habilidades/criar-conector/referencias/caminhos-de-conexao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-connector/reference/discovery.md` | `habilidades/criar-conector/referencias/descobrir-ferramenta.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/build-connector/reference/use-zapier.md` | `habilidades/criar-conector/referencias/usar-zapier.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/canva-creator/SKILL.md` | `habilidades/criar-pecas-no-canva/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/canva-creator/reference/canva-api.md` | `habilidades/criar-pecas-no-canva/referencias/api-do-canva.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/canva-creator/reference/gotchas.md` | `habilidades/criar-pecas-no-canva/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/canva-creator/reference/examples/boutique-brief-campaign.md` | `habilidades/criar-pecas-no-canva/referencias/exemplos/campanha-boutique.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/canva-creator/reference/hubspot-staging.md` | `habilidades/criar-pecas-no-canva/referencias/preparar-no-hubspot.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/proposal-builder/SKILL.md` | `habilidades/criar-proposta/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/proposal-builder/reference/gotchas.md` | `habilidades/criar-proposta/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/proposal-builder/reference/proposal_structure.md` | `habilidades/criar-proposta/referencias/estrutura-da-proposta.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/proposal-builder/reference/discovery_extraction.md` | `habilidades/criar-proposta/referencias/extrair-da-conversa.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/proposal-builder/reference/pricing_method.md` | `habilidades/criar-proposta/referencias/metodo-de-preco.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/proposal-builder/reference/output_template.md` | `habilidades/criar-proposta/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-builder/SKILL.md` | `habilidades/criar-relatorio/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/report-builder/reference/gotchas.md` | `habilidades/criar-relatorio/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-builder/reference/report_spec.md` | `habilidades/criar-relatorio/referencias/especificacao-do-relatorio.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-builder/reference/data_sources.md` | `habilidades/criar-relatorio/referencias/fontes-de-dados.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-builder/reference/output_template.md` | `habilidades/criar-relatorio/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-builder/reference/saved_reports.md` | `habilidades/criar-relatorio/referencias/relatorios-salvos.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/SKILL.md` | `habilidades/criar-vaga/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/job-post-builder/reference/gotchas.md` | `habilidades/criar-vaga/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/existing-document-merge.md` | `habilidades/criar-vaga/referencias/combinar-documento-existente.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/role-intake.md` | `habilidades/criar-vaga/referencias/entrevista-sobre-a-vaga.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/docusign-routing.md` | `habilidades/criar-vaga/referencias/enviar-pelo-docusign.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/job-post-structure.md` | `habilidades/criar-vaga/referencias/estrutura-da-vaga.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/interview-guide-structure.md` | `habilidades/criar-vaga/referencias/estrutura-do-guia-de-entrevista.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/examples/worked-example.md` | `habilidades/criar-vaga/referencias/exemplos/exemplo-resolvido.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/job-post-builder/reference/offer-letter-template.md` | `habilidades/criar-vaga/referencias/modelo-de-carta-proposta.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/brand-style/SKILL.md` | `habilidades/definir-estilo-da-marca/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/lead-finder/SKILL.md` | `habilidades/encontrar-clientes/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/lead-finder/reference/gotchas.md` | `habilidades/encontrar-clientes/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-finder/reference/sourcing.md` | `habilidades/encontrar-clientes/referencias/busca-de-contatos.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-finder/reference/icp_method.md` | `habilidades/encontrar-clientes/referencias/metodo-do-cliente-ideal.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-finder/reference/output_template.md` | `habilidades/encontrar-clientes/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-finder/reference/scoring.md` | `habilidades/encontrar-clientes/referencias/pontuacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/report-pack/SKILL.md` | `habilidades/entregar-relatorios/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/outreach-composer/SKILL.md` | `habilidades/escrever-abordagem/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/outreach-composer/reference/gotchas.md` | `habilidades/escrever-abordagem/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/outreach-composer/reference/output_template.md` | `habilidades/escrever-abordagem/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/outreach-composer/reference/sequence_patterns.md` | `habilidades/escrever-abordagem/referencias/padroes-de-sequencia.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/outreach-composer/reference/slop_test.md` | `habilidades/escrever-abordagem/referencias/teste-de-texto-artificial.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grant-rfp-writer/SKILL.md` | `habilidades/escrever-propostas-para-editais/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/grant-rfp-writer/reference/gotchas.md` | `habilidades/escrever-propostas-para-editais/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grant-rfp-writer/reference/go_no_go.md` | `habilidades/escrever-propostas-para-editais/referencias/decidir-participar.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grant-rfp-writer/reference/opportunity_sources.md` | `habilidades/escrever-propostas-para-editais/referencias/fontes-de-oportunidades.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grant-rfp-writer/reference/org_profile.md` | `habilidades/escrever-propostas-para-editais/referencias/perfil-da-organizacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/grant-rfp-writer/reference/drafting.md` | `habilidades/escrever-propostas-para-editais/referencias/redacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/close-month/SKILL.md` | `habilidades/fechar-o-mes/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/ad-manager/SKILL.md` | `habilidades/gerenciar-anuncios/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/ad-manager/reference/gotchas.md` | `habilidades/gerenciar-anuncios/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ad-manager/reference/diagnostics.md` | `habilidades/gerenciar-anuncios/referencias/diagnosticos.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ad-manager/reference/data_sources.md` | `habilidades/gerenciar-anuncios/referencias/fontes-de-dados.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ad-manager/reference/change_playbook.md` | `habilidades/gerenciar-anuncios/referencias/roteiro-de-mudancas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ad-manager/reference/ad_copy.md` | `habilidades/gerenciar-anuncios/referencias/texto-de-anuncio.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/SKILL.md` | `habilidades/manter-crm/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/crm-autopilot/reference/gotchas.md` | `habilidades/manter-crm/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/hubspot-fields.md` | `habilidades/manter-crm/referencias/campos-do-hubspot.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/salesforce-fields.md` | `habilidades/manter-crm/referencias/campos-do-salesforce.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/lightweight_crm.md` | `habilidades/manter-crm/referencias/crm-em-planilha.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/examples/cleanup-deal.md` | `habilidades/manter-crm/referencias/exemplos/limpar-negociacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/examples/log-email-happy-path.md` | `habilidades/manter-crm/referencias/exemplos/registrar-email.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/examples/log-call-happy-path.md` | `habilidades/manter-crm/referencias/exemplos/registrar-ligacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/cleanup-checklist.md` | `habilidades/manter-crm/referencias/lista-de-limpeza.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/crm-autopilot/reference/standing_mode.md` | `habilidades/manter-crm/referencias/modo-continuo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/seo-ai-visibility/SKILL.md` | `habilidades/melhorar-visibilidade-online/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/seo-ai-visibility/reference/gotchas.md` | `habilidades/melhorar-visibilidade-online/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/seo-ai-visibility/reference/catalog_refresh.md` | `habilidades/melhorar-visibilidade-online/referencias/atualizar-catalogo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/seo-ai-visibility/reference/audit_checklist.md` | `habilidades/melhorar-visibilidade-online/referencias/lista-de-auditoria.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/seo-ai-visibility/reference/content_rewrite.md` | `habilidades/melhorar-visibilidade-online/referencias/reescrever-conteudo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/seo-ai-visibility/reference/ai_visibility.md` | `habilidades/melhorar-visibilidade-online/referencias/visibilidade-em-ia.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/call-list/SKILL.md` | `habilidades/montar-lista-de-ligacoes/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/tax-season-organizer/SKILL.md` | `habilidades/organizar-documentos-fiscais/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/tax-season-organizer/reference/gotchas.md` | `habilidades/organizar-documentos-fiscais/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-season-organizer/reference/connector-queries.md` | `habilidades/organizar-documentos-fiscais/referencias/consultas-aos-conectores.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-season-organizer/reference/examples/quarterly-estimate.md` | `habilidades/organizar-documentos-fiscais/referencias/exemplos/estimativa-trimestral.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-season-organizer/reference/examples/year-end-1099.md` | `habilidades/organizar-documentos-fiscais/referencias/exemplos/formulario-1099-anual.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-season-organizer/reference/output-formats.md` | `habilidades/organizar-documentos-fiscais/referencias/formatos-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-season-organizer/reference/calculation-assumptions.md` | `habilidades/organizar-documentos-fiscais/referencias/premissas-de-calculo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inbox-manager/SKILL.md` | `habilidades/organizar-emails/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/inbox-manager/reference/gotchas.md` | `habilidades/organizar-emails/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inbox-manager/reference/handoffs.md` | `habilidades/organizar-emails/referencias/encaminhamentos.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inbox-manager/reference/digest_format.md` | `habilidades/organizar-emails/referencias/formato-do-resumo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inbox-manager/reference/reply_drafting.md` | `habilidades/organizar-emails/referencias/redigir-respostas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inbox-manager/reference/triage_rules.md` | `habilidades/organizar-emails/referencias/regras-de-triagem.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/pay-the-bills/SKILL.md` | `habilidades/pagar-contas/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/content-strategy/SKILL.md` | `habilidades/planejar-conteudo/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/content-strategy/reference/gotchas.md` | `habilidades/planejar-conteudo/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/content-strategy/reference/examples/retail-boutique-example.md` | `habilidades/planejar-conteudo/referencias/exemplos/exemplo-boutique.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/content-strategy/reference/v2_sources.md` | `habilidades/planejar-conteudo/referencias/fontes-v2.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inventory-planner/SKILL.md` | `habilidades/planejar-estoque/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/inventory-planner/reference/gotchas.md` | `habilidades/planejar-estoque/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inventory-planner/reference/data_sources.md` | `habilidades/planejar-estoque/referencias/fontes-de-dados.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inventory-planner/reference/po_drafting.md` | `habilidades/planejar-estoque/referencias/redigir-pedido-de-compra.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inventory-planner/reference/seasonality.md` | `habilidades/planejar-estoque/referencias/sazonalidade.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/inventory-planner/reference/velocity_and_reorder.md` | `habilidades/planejar-estoque/referencias/velocidade-e-reposicao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/plan-payroll/SKILL.md` | `habilidades/planejar-folha/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/payroll-prep/SKILL.md` | `habilidades/preparar-folha/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/payroll-prep/reference/gotchas.md` | `habilidades/preparar-folha/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/payroll-prep/reference/timesheet_intake.md` | `habilidades/preparar-folha/referencias/entrada-de-horas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/payroll-prep/reference/run_sheet_format.md` | `habilidades/preparar-folha/referencias/formato-da-folha-de-conferencia.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/payroll-prep/reference/anomaly_rules.md` | `habilidades/preparar-folha/referencias/regras-de-anomalia.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/payroll-prep/reference/books_sync.md` | `habilidades/preparar-folha/referencias/sincronizar-contabilidade.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/tax-prep/SKILL.md` | `habilidades/preparar-impostos/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/cash-flow-snapshot/SKILL.md` | `habilidades/prever-fluxo-de-caixa/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/cash-flow-snapshot/reference/gotchas.md` | `habilidades/prever-fluxo-de-caixa/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/cash-flow-snapshot/reference/examples/worked-example.md` | `habilidades/prever-fluxo-de-caixa/referencias/exemplos/exemplo-resolvido.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/cash-flow-snapshot/reference/v2_sources.md` | `habilidades/prever-fluxo-de-caixa/referencias/fontes-v2.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-triage/SKILL.md` | `habilidades/priorizar-contatos/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/lead-triage/reference/gotchas.md` | `habilidades/priorizar-contatos/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-triage/reference/examples/happy-path-triage.md` | `habilidades/priorizar-contatos/referencias/exemplos/exemplo-de-triagem.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/lead-triage/reference/hubspot-scoring.md` | `habilidades/priorizar-contatos/referencias/pontuacao-no-hubspot.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ap-processor/SKILL.md` | `habilidades/processar-contas-a-pagar/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/ap-processor/reference/gotchas.md` | `habilidades/processar-contas-a-pagar/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ap-processor/reference/matching_and_exceptions.md` | `habilidades/processar-contas-a-pagar/referencias/conferencia-e-excecoes.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ap-processor/reference/intake_and_extraction.md` | `habilidades/processar-contas-a-pagar/referencias/entrada-e-extracao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ap-processor/reference/payment_run.md` | `habilidades/processar-contas-a-pagar/referencias/lote-de-pagamento.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ap-processor/reference/coding_rules.md` | `habilidades/processar-contas-a-pagar/referencias/regras-de-classificacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/SKILL.md` | `habilidades/produzir-conteudo-social/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/social-content-engine/reference/canva-api.md` | `habilidades/produzir-conteudo-social/referencias/api-do-canva.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/reference/gotchas.md` | `habilidades/produzir-conteudo-social/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/reference/calendar.md` | `habilidades/produzir-conteudo-social/referencias/calendario.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/reference/examples/okonkwo-campaign.md` | `habilidades/produzir-conteudo-social/referencias/exemplos/campanha-okonkwo.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/reference/shopify-assets.md` | `habilidades/produzir-conteudo-social/referencias/materiais-do-shopify.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/social-content-engine/reference/publishing.md` | `habilidades/produzir-conteudo-social/referencias/publicacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/reactivate/SKILL.md` | `habilidades/reativar-clientes/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/restock/SKILL.md` | `habilidades/repor-estoque/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/ticket-deflector/SKILL.md` | `habilidades/responder-chamados/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/ticket-deflector/reference/gotchas.md` | `habilidades/responder-chamados/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ticket-deflector/reference/examples/deny-refund-request.md` | `habilidades/responder-chamados/referencias/exemplos/negar-reembolso.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/ticket-deflector/reference/examples/respond-refund-request.md` | `habilidades/responder-chamados/referencias/exemplos/responder-pedido-de-reembolso.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/speed-to-lead/SKILL.md` | `habilidades/responder-contatos-rapido/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/speed-to-lead/reference/approval.md` | `habilidades/responder-contatos-rapido/referencias/aprovacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/speed-to-lead/reference/gotchas.md` | `habilidades/responder-contatos-rapido/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/speed-to-lead/reference/response_patterns.md` | `habilidades/responder-contatos-rapido/referencias/padroes-de-resposta.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/speed-to-lead/reference/qualification.md` | `habilidades/responder-contatos-rapido/referencias/qualificacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/monday-brief/SKILL.md` | `habilidades/resumir-a-semana/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/marketing-monday/SKILL.md` | `habilidades/resumir-marketing-da-semana/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/contract-review/SKILL.md` | `habilidades/revisar-contrato/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/contract-review/reference/gotchas.md` | `habilidades/revisar-contrato/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/contract-review/reference/docusign-fetch.md` | `habilidades/revisar-contrato/referencias/buscar-no-docusign.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/contract-review/reference/gmail-fetch.md` | `habilidades/revisar-contrato/referencias/buscar-no-gmail.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/contract-review/reference/m365-fetch.md` | `habilidades/revisar-contrato/referencias/buscar-no-m365.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/contract-review/reference/examples/flagged-summary-saas.md` | `habilidades/revisar-contrato/referencias/exemplos/resumo-com-alertas-saas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/smb-router/SKILL.md` | `habilidades/roteador-pequenos-negocios/SKILL.md` | Traduzido | — | paridade estrutural |
| `skills/smb-router/reference/connector-map.md` | `habilidades/roteador-pequenos-negocios/referencias/mapa-de-conectores.md` | Traduzido | — | paridade estrutural |
| `skills/hiring-screener/SKILL.md` | `habilidades/selecionar-candidatos/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/hiring-screener/reference/gotchas.md` | `habilidades/selecionar-candidatos/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/hiring-screener/reference/rubric.md` | `habilidades/selecionar-candidatos/referencias/criterios-de-avaliacao.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/hiring-screener/reference/onboarding.md` | `habilidades/selecionar-candidatos/referencias/integracao-do-contratado.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/hiring-screener/reference/candidate_comms.md` | `habilidades/selecionar-candidatos/referencias/mensagens-aos-candidatos.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/hiring-screener/reference/fair_screening.md` | `habilidades/selecionar-candidatos/referencias/selecao-justa.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/growth-pulse/SKILL.md` | `habilidades/ver-pulso-do-crescimento/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/growth-pulse/reference/gotchas.md` | `habilidades/ver-pulso-do-crescimento/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/growth-pulse/reference/data_sources.md` | `habilidades/ver-pulso-do-crescimento/referencias/fontes-de-dados.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/growth-pulse/reference/thresholds.md` | `habilidades/ver-pulso-do-crescimento/referencias/limites.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/growth-pulse/reference/output_template.md` | `habilidades/ver-pulso-do-crescimento/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/business-pulse/SKILL.md` | `habilidades/ver-pulso-do-negocio/SKILL.md` | Parcial | descrição de ativação traduzida; corpo em inglês | descoberta |
| `skills/business-pulse/reference/gotchas.md` | `habilidades/ver-pulso-do-negocio/referencias/armadilhas.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/business-pulse/reference/data_sources.md` | `habilidades/ver-pulso-do-negocio/referencias/fontes-de-dados.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/business-pulse/reference/v2_sources.md` | `habilidades/ver-pulso-do-negocio/referencias/fontes-v2.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/business-pulse/reference/thresholds.md` | `habilidades/ver-pulso-do-negocio/referencias/limites.md` | Pendente | só identificadores e caminhos migrados | links |
| `skills/business-pulse/reference/output_template.md` | `habilidades/ver-pulso-do-negocio/referencias/modelo-de-saida.md` | Pendente | só identificadores e caminhos migrados | links |
