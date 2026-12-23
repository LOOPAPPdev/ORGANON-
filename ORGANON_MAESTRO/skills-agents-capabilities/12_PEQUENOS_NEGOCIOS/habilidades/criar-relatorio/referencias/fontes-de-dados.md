# Fontes de dados

Correspondência entre métrica e conector. Puxe tudo em um lote paralelo; nunca em série.

---

## O sistema contábil — a espinha da maioria dos relatórios

A maioria dos relatórios de pequenos negócios se resolve no sistema contábil. O que estiver conectado (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) é a fonte; são equivalentes (`../../../compartilhado/neutralidade-de-conectores.md`). As famílias de métricas abaixo estão escritas com os nomes dos relatórios do QuickBooks; as seções de NetSuite, Xero, MYOB e Zoho Books dizem de onde cada família vem lá. Os valores levam o código de moeda do negócio (`../../../compartilhado/moeda-e-pais.md`).

### QuickBooks

| Família de métricas | De onde vem |
|---|---|
| Receita, despesas, lucro líquido | Relatório de resultado: das linhas ou de `monthlyBreakdown`, nunca de `totalExpenses` / `grossProfit` / `grossProfitMargin` do resumo, que informam 0 / 100% contra linhas reais (Armadilha 2) |
| Receita por local ou classe | Resultado com divisão por classe ou local |
| Contas a receber por idade | Resumo de contas a receber por idade, sempre restrito; veja abaixo |
| Contas a pagar por idade | **Detalhe** de contas a pagar por idade (`qbo_accounting_get_ap_aging_detail`), restrito por `vendor_name` ou `due_before`; monte as faixas você mesmo a partir das linhas. Nunca o resumo de contas a pagar por idade: ele abate créditos de fornecedores nas faixas e informa totais vencidos negativos (um defeito dessa ferramenta, `../../../compartilhado/armadilhas-de-relatorios-quickbooks.md` Armadilha 6) |
| Posição de caixa | Balanço patrimonial |
| Vendas por cliente | Resumo de vendas por cliente, com as linhas de total filtradas; veja abaixo |
| Vendas por produto | Resumo de vendas por produto |
| Despesa de folha | Linhas de folha do resultado |

**Alternativa:** se o QuickBooks retornar vazio, um estado de sincronização em andamento ou um erro de autenticação, marque as métricas afetadas como "n/d — QuickBooks indisponível" e continue com as outras fontes. Não tente de novo em repetição e não peça ao dono para reconectar no meio do relatório.

### Relatórios por idade precisam ser restritos, sempre

Uma chamada por idade sem restrição falha em qualquer contabilidade real. Em um sistema contábil de porte médio, o resumo de contas a receber por idade retorna bem mais de cem mil caracteres, estoura o limite de saída da ferramenta e volta sem nada aproveitável. Não é um caso-limite; é o resultado normal de um negócio com algumas centenas de clientes.

Passe sempre argumentos que estreitem a busca. Os três que importam:

- um teto dos N maiores, para que só voltem os maiores saldos
- um mínimo de dias de atraso, que elimina por completo a faixa em dia
- um valor mínimo, que elimina a longa cauda de saldos pequenos

Para um relatório, "os vinte maiores saldos com pelo menos um dia de atraso" é o formato útil e sempre cabe. Se o dono realmente precisar de todas as linhas, puxe o relatório detalhado por cliente em vez de pedir a carteira inteira de uma vez.

A mesma regra vale para contas a pagar por idade, que vem do relatório detalhado: estreite por fornecedor ou data de vencimento. É o menor dos dois relatórios, mas cresce do mesmo jeito.

### Vendas por cliente conta duas vezes os clientes principais

O resumo de vendas por cliente retorna duas linhas para todo cliente com subclientes ou trabalhos embaixo: uma linha-resumo do principal e uma linha de total separada para o mesmo principal. As duas trazem o mesmo valor. A própria lista de principais clientes do relatório contém ambas.

Lido sem cuidado, isso põe um cliente duas vezes na ordem (uma com o próprio nome e outra como "Total for" desse nome) e exagera toda concentração calculada a partir daí.

Descarte as linhas cujo tipo nos metadados as marca como total antes de ordenar, somar ou calcular concentração. Mantenha a linha-resumo do principal; ela é a verdadeira. A concentração feita com linhas não filtradas está errada sempre, não de vez em quando.

---

## HubSpot — funil e clientes

| Família de métricas | De onde vem |
|---|---|
| Número de negociações por fase | Busca de negociações no CRM |
| Taxa de ganho, tempo de ciclo | Negociações com datas de fechamento e resultados |
| Funil ponderado | Valor da negociação vezes a probabilidade da fase |
| Contatos novos, origens | Contatos com data de criação e propriedade de origem |
| Desempenho por responsável | Negociações agrupadas por responsável |

**Atenção:** valores de negociações no CRM são previsões. Quando um relatório mistura dados do CRM e da contabilidade, a receita sempre vem da contabilidade. Diga de qual fonte veio cada número.

---

## Processadores de pagamento

| Fonte | Para que serve |
|---|---|
| PayPal | Liquidações, tarifas, contestações, detalhe das transações |
| Stripe | Liquidações, tarifas, reembolsos, receita de assinaturas |
| Square | Vendas presenciais, divisões por local, gorjetas |

**Risco de contagem dupla.** Um pedido do Shopify liquidado pelo Stripe aparece nos dois. Escolha um sistema como fonte de receita por relatório, declare a escolha no resumo e use o outro só para tarifas e datas.

---

## Shopify

Pedidos, receita por SKU, desempenho por variante, situação do atendimento, reembolsos. A melhor fonte para tudo que é agrupado por produto.

O CMV em geral não está no Shopify. Métricas de margem precisam do QuickBooks ou de um arquivo de custos enviado.

---

## NetSuite

Comum na ponta maior do segmento. As mesmas famílias de métricas da seção do QuickBooks via `ns_runReport` e `ns_runCustomSuiteQL`, mais CMV por item e avaliação do estoque.

---

## Xero

As mesmas famílias de métricas da seção do QuickBooks, de `get_profit_and_loss` (receita, despesas, lucro líquido, por período), `get_aged_receivables` (contas a receber por idade, com as mesmas regras de restrição) e `get_bills` (contas a pagar). O registro da organização fornece a moeda base e o exercício, então as referências de período se resolvem pelo fim de exercício do negócio.

---

## Ramp e Expensify

Gastos no cartão, categorias de despesa, comprovantes, reembolsos. Úteis para relatórios do lado das despesas e para pegar gastos que ainda não chegaram à contabilidade.

**Ramp** também traz saldos reais de contas bancárias e de tesouraria do negócio, com histórico, mais o detalhe de contas de fornecedores e análise de gastos em linguagem natural. As ações de gravação dele (aprovar ou rejeitar uma conta, marcar uma conta como pronta para sincronizar) pertencem a `processar-contas-a-pagar`, nunca a um relatório. Aqui, só leitura.

**O Expensify só faz buscas de leitura.** Relatórios de despesas, despesas individuais, faturas, viagens, totais agrupados por categoria e status de aprovação. A comprovação por recibo é um filtro de primeira classe: "despesas acima de USD 75 sem comprovante anexado" é uma busca real e um relatório de fato útil.

**Reembolsos aparecem nos dois.** Ramp e Expensify se sobrepõem aqui. Escolha um como fonte de reembolsos por relatório, diga qual e use o outro para o detalhe que só ele tem: a mesma regra dos processadores.

---

## MYOB

O sistema contábil dos negócios com MYOB. **Só leitura.** O mesmo formato de resultado e contas a receber do QuickBooks, com três limites rígidos que vale declarar no relatório em vez de descobrir no meio da execução.

| Família de métricas | De onde vem |
|---|---|
| Receita, despesas, lucro líquido | Resultado, com divisão mensal ou trimestral e comparação com o ano anterior |
| Contas a receber por idade e cliente | Saldos em aberto de clientes, com sinalização de risco |
| Contas a pagar | Valores a pagar em aberto |
| Totais de vendas | Totais das faturas de venda |
| Condições de pagamento | Condições de pagamento padrão |

- **Sem saldos bancários ou de caixa.** O MYOB dá as pernas de contas a receber e a pagar, nunca o dinheiro disponível. Uma métrica de posição de caixa vinda do MYOB não está disponível; diga isso em vez de substituir por contas a receber.
- **Sem detalhe de contato dos clientes.** Só nomes e saldos.
- **Três exercícios.** Os relatórios cobrem o exercício atual e os dois anteriores. Uma comparação de quatro anos não está disponível; diga isso em vez de retornar uma série curta que parece completa.
- Toda referência de período ("último trimestre", "exercício até a data") significa o *exercício financeiro do negócio*, a menos que o dono diga calendário. Resolva as datas do exercício uma vez e reutilize-as em toda a execução.

---

## Zoho Books

O sistema contábil dos negócios com Zoho. Leituras por documento, sem endpoints de relatório: as
famílias de métricas são montadas a partir de listas, e o relatório diz isso.

| Família de métricas | De onde vem |
|---|---|
| Receita (faturada) | `list_invoices` por intervalo de datas com `response_option=3` para o total somado; por cliente via `customer_id`, por item via `item_id` |
| Despesas | `list_expenses` por intervalo de datas, agrupadas por `account_name` ou `vendor_name` |
| Contas a receber por idade | `list_invoices` com `status=overdue`, em faixas por `due_date`; `list_contacts` com `filter_by=Invoice.OverDue` para `outstanding_receivable_amount` por cliente |
| Contas a pagar (compromissos abertos) | `list_purchase_orders` abertos, mais `list_expenses` com `status=unbilled` |
| Posição de caixa | `list_bank_accounts`: `current_balance` por conta ativa |
| Vendas por cliente / produto | `list_invoices` agrupado por `customer_name` ou por `item_name` da linha; `list_sales_orders` para pedidos ainda não faturados |
| Despesa de folha | Indisponível: não há resultado. Tire do conector de folha (`conciliar-o-mes` Etapa 5a) ou de uma exportação |

- **Sem endpoints de resultado, fluxo de caixa ou contas por idade.** O "lucro líquido" é a receita faturada menos as despesas registradas, rotulado assim; um resultado verdadeiro vem da exportação de Reports.
- **Sem objeto de conta a pagar e sem pagamentos a fornecedores.** Contas a pagar são só pedidos de compra e despesas.
- **Sem lista de transações bancárias.** Só saldos, com uma contagem `uncategorized_transactions` por conta.
- O registro da organização (`get_organization`) fornece `country_code`, `currency_code` e `fiscal_year_start_month`, então as referências de período se resolvem pelo fim de exercício do negócio.

---

## O caminho por arquivo enviado

**É um modo de primeira classe, não um reduzido.** Uma grande parte dos donos tem ferramentas espalhadas e nenhum conector limpo.

Quando nenhum conector cobre uma métrica:

1. Diga com clareza o que precisa: "Exporte seu relatório de vendas do período e solte aqui."
2. Aceite CSV ou XLSX. Leia a linha de cabeçalho e mapeie as colunas para as métricas da especificação.
3. Se faltar uma coluna necessária, cite-a especificamente ("não há coluna de custo, então não consigo calcular a margem") em vez de descartar a métrica em silêncio.
4. Registre o mapeamento de colunas do arquivo na especificação salva, para que a próxima execução possa reutilizá-lo.

Um relatório feito a partir de um arquivo é um relatório de verdade. Entregue o mesmo resumo na conversa e a mesma planilha.

---

## Regra da busca em paralelo

Toda chamada a uma fonte sai em um lote. Relatórios costumam tocar quatro ou cinco sistemas, e buscas em série transformam uma habilidade de trinta segundos em uma espera de dois minutos que os donos não aguentam duas vezes.

Registre as falhas internamente. Mostre-as no apêndice do relatório, nunca no meio.
