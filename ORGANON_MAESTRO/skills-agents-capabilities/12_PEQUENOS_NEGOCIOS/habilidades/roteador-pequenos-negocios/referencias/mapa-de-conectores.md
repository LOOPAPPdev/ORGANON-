# Mapa de conectores

Conectores exigidos e opcionais por habilidade, mais a alternativa de cada uma sem nenhum conector. O roteador usa este mapa para não recomendar algo que vai falhar em parte e para oferecer o caminho alternativo.

**As listas abaixo são os caminhos testados, não uma barreira.** Quando o dono quiser que uma habilidade use uma ferramenta não listada para ela, encaminhe primeiro para `criar-conector`: ela verifica o diretório de conectores e depois conecta pelo Zapier. Quando a conexão existe, a ferramenta entra naquela habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.

Toda habilidade funciona sem conectores. "Exigido", abaixo, significa exigido para o caminho *conectado*; a coluna da alternativa está sempre disponível.

**Formatos de chamada.** Os formatos de parâmetros que os conectores exigem e que as descrições das ferramentas não deixam claros estão reunidos em [`../../../compartilhado/formatos-de-chamada.md`](../../../compartilhado/formatos-de-chamada.md); a habilidade lê a linha de um conector antes da primeira chamada a ele.

**Um produto, talvez duas entradas.** O conector do próprio dono e o registro do mesmo produto no manifest do plugin (`pequenos-negocios:<name>`) contam como um; o requisito é atendido se qualquer um dos dois estiver autorizado (`../../../compartilhado/neutralidade-de-conectores.md`, "One connector, two registrations").

**Os requisitos são categorias, não fornecedores.** Onde uma linha diz "um sistema contábil", qualquer um entre MYOB, NetSuite, QuickBooks, Xero ou Zoho Books atende; "um conector de pagamentos" é qualquer um entre PayPal, Square ou Stripe; "um CRM" é qualquer um entre HubSpot, Monday.com, Salesforce ou Zoho CRM (o Salesforce é adicionado pelo dono como conector personalizado, não está no manifest); "uma loja" é Shopify ou Square (os conectores que guardam pedidos e estoque); "E-mail" é Gmail ou Microsoft 365; "um repositório de arquivos" é Google Drive ou Microsoft 365 (o Microsoft 365 é um só conector que cobre essas duas categorias e é adicionado pelo dono como conector personalizado, não está no manifest); e nenhum fica acima de outro (`../../../compartilhado/neutralidade-de-conectores.md`). As listas de fornecedores estão em ordem alfabética. Os limites de capacidade que importam para um requisito estão nas notas abaixo de cada tabela, escritos como o que o conector guarda, não como classificação.

---

## Administrar o negócio

| Habilidade | Exigido | Opcional | Alternativa sem conector |
|---|---|---|---|
| `criar-relatorio` | qualquer fonte de dados | Expensify, HubSpot, MYOB, NetSuite, PayPal, QuickBooks, Ramp, Shopify, Square, Stripe, Xero, Zoho Books | envio de CSV/XLSX — totalmente funcional |
| `ver-pulso-do-negocio` | nenhum | Calendar, DocuSign, Expensify, Gmail ou M365, Gusto, HubSpot, MYOB, NetSuite, PayPal, QuickBooks, Ramp, RingEx Chat, Shopify, Slack, Stripe, TikTok Ads, Xero, Zoho Books, Zoho Desk | monta com o que existir ou com dados colados |
| `prever-fluxo-de-caixa` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) ou um conector de pagamentos (PayPal, Square ou Stripe) | Gusto, Ramp, Shopify | envio de CSV |
| `conciliar-o-mes` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) | Expensify, Gusto, PayPal, Ramp, Shopify, Square, Stripe | envio de extratos/CSV |
| `cobrar-faturas` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) | Airwallex, Gmail, Microsoft 365, PayPal, Shopify, Square, Stripe | entra CSV de contas a receber, saem lembretes redigidos |
| `processar-contas-a-pagar` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) + E-mail (Gmail ou M365) | Expensify, Ramp | envio de contas em PDF/foto, lançamentos exportados |
| `preparar-folha` | Gusto ou QuickBooks Payroll | um sistema contábil com permissão de gravação, para o lançamento contábil | envio das horas → folha de conferência validada |
| `planejar-estoque` | Shopify ou Square | Calendar, NetSuite, QuickBooks | CSV de vendas e estoque |
| `organizar-emails` | Gmail ou M365 | Slack | texto de e-mail colado/encaminhado |
| `selecionar-candidatos` | E-mail (Gmail ou M365) + Calendar | DocuSign, Drive ou M365, Gusto, Trello | envio de currículos, rascunhos para envio manual |
| `criar-vaga` | nenhum | DocuSign, Drive ou M365 | totalmente independente |
| `revisar-contrato` | nenhum (envio de arquivo) | DocuSign, Drive ou M365, Gmail ou M365 | o envio de arquivo é o modo principal |
| `organizar-documentos-fiscais` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) | Expensify, Gusto, PayPal, Ramp, Square, Stripe | envio de CSV/documentos; o cálculo de imposto é só dos EUA (`../../../compartilhado/moeda-e-pais.md`) |
| `responder-chamados` | um conector de pagamentos (PayPal, Square ou Stripe), um CRM ou E-mail | Atlassian, RingEx Chat, Shopify, Zoho Desk | texto colado |

Notas de capacidade dos sistemas contábeis (o que cada um guarda, segundo seus próprios arquivos de referência):
- **MYOB** — demonstração de resultado, saldos a receber e a pagar, totais de vendas, condições de pagamento. Sem saldos bancários ou de caixa, sem detalhes de fornecedores ou beneficiários, sem e-mails de clientes. A habilidade que precisa disso pergunta ao dono ou usa outra fonte, e avisa.
- **Xero** — demonstração de resultado, transações bancárias, contas, faturas, recebíveis por idade, registro da organização. Os anexos de contas e faturas são visíveis. Veja `../../conciliar-o-mes/referencias/conciliar-xero.md`.
- **NetSuite** — contabilidade completa por relatórios e SuiteQL. Comum na ponta maior do segmento.
- **QuickBooks** — contabilidade completa, com as armadilhas de relatório descritas em `../../../compartilhado/armadilhas-de-relatorios-quickbooks.md`.
- **Zoho Books** — faturas, orçamentos, pedidos de venda, despesas, pedidos de compra, pagamentos de clientes, saldos de contas bancárias e de caixa, contatos com marcação 1099, registro da organização. Sem objeto de conta a pagar, sem extrato de transações bancárias, sem lançamentos contábeis, sem endpoints de relatório (resultado, fluxo de caixa, contas por idade). A habilidade que precisa disso pede a exportação e avisa; veja `../../conciliar-o-mes/referencias/conciliar-zoho-books.md`.
- Dois sistemas contábeis conectados: leia os dois, nomeie um como fonte oficial dos totais e nunca some os dois.

Notas de capacidade de lojas e pontos de venda (o que cada um guarda, segundo seus próprios arquivos de referência; a categoria está definida em `../../../compartilhado/neutralidade-de-conectores.md`):
- **Shopify** — pedidos, clientes, produtos com imagens, níveis de estoque e análises ShopifyQL; o registro da loja traz país e moeda. Sem repasses: os escopos do conector excluem o Shopify Payments, então o prazo de liquidação é perguntado ao dono, nunca deduzido (`../../prever-fluxo-de-caixa/referencias/fontes-v2.md`). Um `productId` por leitura de estoque (`../../../compartilhado/formatos-de-chamada.md`).
- **Square** — pedidos com itens, catálogo com imagens, contagens de estoque, pagamentos e repasses; o registro do comerciante traz país e moeda. A lista de pagamentos cobre uma loja por chamada, então as habilidades percorrem as lojas uma a uma. Os repasses podem estar estruturalmente ausentes em uma conta de produção.
- Uma loja sozinha atende qualquer requisito escrito como "um CRM, um conector de pagamentos ou uma loja": o histórico de pedidos mostra quem comprou o quê e quando.
- Loja e conector de pagamentos conectados ao mesmo tempo: um pedido e sua liquidação são uma só venda. A receita vem da fonte que o dono nomear como oficial; a outra fornece prazos, tarifas ou estoque.

## Fazer o negócio crescer

| Habilidade | Exigido | Opcional | Alternativa sem conector |
|---|---|---|---|
| `encontrar-clientes` | Apollo ou Clay | HubSpot | pesquisa na web + CSV de clientes |
| `escrever-abordagem` | Gmail ou M365 | Apollo, Clay, HubSpot, Mailchimp | só rascunho, para colar em qualquer lugar |
| `responder-contatos-rapido` | HubSpot + E-mail (Gmail ou M365) | Calendar, RingEx Chat | consultas encaminhadas/coladas |
| `priorizar-contatos` | HubSpot | Apollo, Calendar, Clay, Gmail ou M365 | lista de contatos colada/enviada |
| `criar-proposta` | Drive ou M365 | Apollo, Atlassian, Canva, DocuSign, Notion, Trello, Zoom; um sistema contábil ou um conector de pagamentos para o histórico de preços e a fatura do sinal | entram arquivos, saem DOCX/PDF |
| `manter-crm` | um CRM (HubSpot, Monday.com, Salesforce ou Zoho CRM) | Calendar, Notion, RingEx Chat, Trello, Zoom | CRM em planilha incluído |
| `ver-pulso-do-crescimento` | HubSpot + uma fonte de receita | Mailchimp, PayPal, Shopify, Square, Stripe, TikTok Ads | exportações CSV |
| `planejar-conteudo` | QuickBooks ou PayPal | Shopify, Square | CSV de vendas |
| `produzir-conteudo-social` | Canva | HubSpot, Mailchimp, Notion, Shopify, Trello | calendário + textos + briefings para publicação manual |
| `criar-pecas-no-canva` | Canva, HubSpot | Shopify, Square — fotos e preços de produtos lidos da loja antes de pedi-los ao dono | entra o briefing; saem calendário, textos e briefings de peças para criação e publicação manuais |
| `acompanhar-reputacao` | um CRM, um conector de pagamentos (PayPal, Square ou Stripe) ou uma loja (Shopify ou Square) | Gmail ou M365, Zoho Desk | avaliações coladas/exportadas + web |
| `gerenciar-anuncios` | TikTok Ads (nativo); outras plataformas de anúncios por uma conexão do Zapier feita com `criar-conector` | Canva | exportações CSV de desempenho — o caminho comum hoje |
| `melhorar-visibilidade-online` | nenhum (nativa da web) | Shopify, Wix | percorre qualquer site público |
| `escrever-propostas-para-editais` | Drive ou M365 | DocuSign, Calendar, Trello | envio de documentos + pesquisa na web |

## Criação e configuração

| Habilidade | Exigido | Opcional | Alternativa |
|---|---|---|---|
| `criar-agente` | nenhum | aquilo com que o agente criado trabalhar | nativa |
| `criar-conector` | nenhum | Emergent, Zapier | ela cria a alternativa |
| `configurar-pequeno-negocio` | nenhum | todos | por entrevista, recomenda o que conectar |
| `definir-estilo-da-marca` | nenhum | site via WebFetch | descrição da marca em palavras simples; padrão da casa se o dono pular |

## Comandos (11 pastas + 1 cadeia dentro de habilidade)

As onze pastas de comando estão listadas abaixo. O décimo segundo fluxo é a cadeia agendada de consultas, que fica dentro da habilidade `responder-contatos-rapido` e não em pasta própria; seu requisito é o mesmo de `responder-contatos-rapido` (HubSpot + Gmail).

Os comandos herdam os requisitos das habilidades que encadeiam. O requisito da primeira habilidade decide se o comando pode começar; as etapas opcionais se reduzem conforme cada habilidade.

| Comando | Requisito para começar |
|---|---|
| `/entregar-relatorios` | qualquer conector de dados, ou CSV |
| `/pagar-contas` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) + E-mail (Gmail ou M365) |
| `/repor-estoque` | Shopify, Square ou CSV |
| `/ampliar-funil-de-vendas` | Apollo ou Clay, + HubSpot |
| `/resumir-marketing-da-semana` | qualquer um entre PayPal / Shopify / HubSpot; o TikTok Ads acrescenta a camada de gasto pago |
| `/reativar-clientes` | um CRM, um conector de pagamentos (PayPal, Square ou Stripe) ou uma loja (Shopify ou Square); um sistema contábil e uma central de atendimento acrescentam o histórico de faturas e de serviço |
| `/planejar-folha` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books); Gusto ou QuickBooks Payroll para a etapa das horas |
| `/fechar-o-mes` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) |
| `/preparar-impostos` | um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books); o cálculo de imposto só roda para negócios dos EUA |
| `/resumir-a-semana` | nenhum — adapta-se ao que houver |
| `/montar-lista-de-ligacoes` | HubSpot; E-mail (Gmail ou M365) acrescenta contexto, Google Calendar acrescenta as reservas, Apollo ou Clay acrescenta a adequação da empresa (uso cobrado, perguntado uma vez) |
