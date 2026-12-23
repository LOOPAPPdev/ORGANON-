# Zoho Books — Referência de conciliação

Irmão de [conciliar-quickbooks.md](conciliar-quickbooks.md) e de
[conciliar-xero.md](conciliar-xero.md). A mesma sequência de fechamento, o mesmo pacote;
as leituras e o sinal de "precisa de atenção" mudam porque a superfície do conector
muda.

Toda chamada leva `organization_id`; obtenha-o uma vez em
`list_organizations` (ou `get_organization`, que também devolve os campos de
localidade) e reutilize-o.

---

## O que o conector guarda e o que não guarda

| Guarda | Não guarda |
|---|---|
| Faturas, orçamentos, pedidos de venda, pagamentos de clientes | Contas, pagamentos a fornecedores |
| Despesas, pedidos de compra | Transações bancárias ou extrato bancário |
| Contas bancárias e de caixa com saldos e contagem de itens sem categoria | Lançamentos contábeis |
| Contatos (clientes e fornecedores, com uma marca de 1099) | Qualquer relatório: resultado, fluxo de caixa, contas por idade |
| Plano de contas com saldos (`list_chart_of_accounts` com `showbalance`) | |
| Cadastro da organização: país, moeda, início do exercício | |

Declare isso no pacote: um contador precisa saber que partes vieram do
conector e quais de uma exportação.

---

## Relatórios a puxar

### Resultado — de uma exportação

Não há endpoint de resultado. Peça a exportação **Profit and Loss** (Reports →
Profit and Loss → Export, mês-alvo) antes de a Etapa 2 rodar, mesmo com o
conector conectado. Diga o motivo em uma linha: *"O Zoho Books não expõe
relatórios pelo conector, então preciso da exportação do resultado; todo o resto eu
consigo ler direto."*

Um substituto quando o dono não consegue exportar: receita faturada de
`list_invoices` (`date_start`/`date_end`, `response_option=3` para o `total`
somado) menos as despesas registradas de `list_expenses` no mesmo intervalo.
Identifique como *"faturado menos registrado, não é um resultado contábil"* em todo lugar em que aparecer.

### O registro — três listas de documentos

| Parte | Ferramenta | O que contém |
|---|---|---|
| Faturas | `list_invoices` com `date_start` / `date_end`, `per_page` até 200 | Faturas de clientes, todas as situações; filtro `status` para `paid`, `unpaid`, `overdue`, `draft`, `void` |
| Despesas | `list_expenses` com `date_start` / `date_end` | Dinheiro gasto, classificado em um `account_name`, com `vendor_name` e `status` |
| Pedidos de compra | `list_purchase_orders` do mês | Compromissos em aberto com fornecedores |

Exclua do fechamento os documentos `draft` e `void`. Pagine até
`page_context.has_more_page` ser falso; uma única página não é o mês.

Campos principais:

| Campo | Observações |
|---|---|
| `date`, `due_date` | Datas do documento |
| `status`, `current_sub_status` | `overdue` traz `due_days` como texto ("Overdue by 323 days") |
| `customer_name` / `vendor_name` | Contraparte |
| `total`, `balance` | Total do documento e o que ainda está em aberto |
| `has_attachment` | Comprovante ou documento anexado |
| `reminders_sent`, `last_reminder_sent_date` | Histórico de cobrança da fatura |
| `currency_code`, `exchange_rate` | Por documento; os campos `bcy_*` estão na moeda base |

---

## O sinal de "precisa de atenção": transações sem categoria por conta

`list_bank_accounts` (`filter_by=Status.Active`) devolve cada conta bancária e de caixa
com `current_balance`, `bank_balance` e
`uncategorized_transactions`. Essa contagem é o sinal de atenção: linhas do
extrato que o dono ainda não classificou.

A Etapa 2 em um sistema contábil Zoho Books relata:

```
Transações bancárias sem categoria:   9 em 2 contas (Operating 7, Savings 2)
```

As linhas em si não podem ser listadas pelo conector. Diga ao dono
a contagem e a conta, e que elas são classificadas no Zoho Books
(Banking → conta → Uncategorized) antes de o fechamento avançar. A linha "Precisa de atenção"
do bloco de resumo da Etapa 6 traz essa contagem.

`Undeposited Funds` é uma conta de caixa nesta lista, não um banco. Um saldo
grande ali no fim do mês significa pagamentos de clientes recebidos e ainda não
depositados: cite como item em aberto, não como dinheiro em caixa.

---

## Detecção de duplicatas: percorra documentos

A mesma regra do Xero: um documento digitado duas vezes são dois documentos. A Etapa 4 percorre
faturas e despesas separadamente:

- O mesmo `customer_name` (faturas) ou `vendor_name` (despesas)
- O mesmo `total` (até 0.01 de diferença na moeda base)
- Datas com até 5 dias corridos de intervalo
- Os dois em aberto, ou um pago dentro da janela

Despesas recorrentes (`recurring_expense_id` preenchido) e faturas criadas a partir de uma
fatura recorrente (`recurring_invoice_id` preenchido) são o falso positivo usual;
mostre o ID para o dono ver o motivo.

---

## Comprovantes: verifique o documento, depois a pasta

`has_attachment` em faturas e despesas diz se há um arquivo anexado.
Acima do limite de atenção, leia-o primeiro:

- `true` → "comprovante registrado (Zoho Books)"
- `false` → recorra à busca na pasta e depois a perguntar ao dono

---

## Repasses dos processadores: sem extrato bancário, então roda a correspondência por CSV

O conector não tem lista de transações bancárias, então um repasse não pode ser achado como
linha do sistema contábil. A Etapa 3 em um sistema contábil Zoho Books vai direto para a correspondência por CSV de
[repasses-do-paypal.md](repasses-do-paypal.md): o relatório de liquidação do processador
comparado ao **extrato bancário** que o dono envia. Peça o
extrato junto com a exportação do resultado.

Duas coisas o conector fornece para esta frente:

- `list_customer_payments` do mês: pagamentos registrados em
  faturas, com `payment_mode` e `reference_number`. Um repasse de processador
  registrado como pagamento de cliente aparece aqui.
- As faturas trazem `payment_options.payment_gateways`: que gateways (Stripe,
  PayPal) a fatura foi configurada para aceitar. Isso diz de que processador
  esperar a liquidação dela.

---

## País, moeda e exercício

`get_organization` devolve `country_code`, `currency_code` e
`fiscal_year_start_month` como índice de mês a partir de zero (`0` = janeiro, então o
fim do exercício é o último dia do mês anterior ao índice). Leia-os no
início do fechamento se o contexto do negócio não os trouxer e use-os
em todo valor, nos limites e para decidir se a Etapa 9 oferece `/preparar-impostos`. A
regra é `../../../compartilhado/moeda-e-pais.md`.

---

## Quando falta um conector — Zoho Books não conectado

Siga este caminho só quando nenhum registro do Zoho Books funcionar. Um
`pequenos-negocios:zoho-books` não autorizado ao lado do Zoho Books ativo do próprio dono está conectado:
chame o registro do dono (`../../../compartilhado/neutralidade-de-conectores.md`, "Um
conector, dois registros").

Peça **três exportações**: o relatório **Profit and Loss**, o relatório **Account
Transactions** (todas as contas, o mês) e o **extrato bancário**.
A contagem de itens sem categoria vem da tela Banking; peça-a como quarto
item ou diga no pacote que ela não estava disponível.

---

## Paginação e limites

`per_page` vai até 200 em faturas; o padrão é 10. Defina-o e pagine por
`has_more_page`. Somas saem mais baratas com `response_option=3` (só contagem e
totais) do que listando todos os documentos.
