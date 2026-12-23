# Xero — Referência de conciliação

Irmão de [conciliar-quickbooks.md](conciliar-quickbooks.md). A mesma sequência de
fechamento, o mesmo pacote; as leituras e o sinal de "precisa de atenção" mudam
porque o modelo de dados do Xero muda.

**Os nomes de ferramentas abaixo vêm da superfície publicada do conector do Xero.
Confirme cada um no servidor conectado antes do primeiro fechamento real.**

---

## Relatórios a puxar

### Resultado

`get_profit_and_loss` do mês-alvo, do primeiro ao último dia. Regime de
competência, a menos que o dono use caixa. Os mesmos campos adiante do caminho do QuickBooks:
receita total, lucro bruto, lucro líquido, total de despesas operacionais.

### O registro — o que "toda linha" significa no Xero

O Xero não tem uma leitura única do registro mensal de transações. O registro do
fechamento são três coisas, puxadas separadamente:

| Parte | Ferramenta | O que contém |
|---|---|---|
| Contas | `get_bills` com `include_line_items=true` | Faturas de fornecedores, pagas e em aberto |
| Faturas | `get_invoices` com `include_line_items=true` | Faturas de clientes, pagas e em aberto |
| Fila bancária | `get_bank_account_transactions` | Linhas do extrato bancário, conciliadas e não conciliadas |

`get_bank_account_transactions` não é o registro mensal por si só; a própria
descrição dela diz para não tratá-la assim. Contas e faturas trazem o
detalhe classificado; a fila bancária mostra o que foi e o que não foi associado.

**Declare o escopo no pacote.** A linha "Conciliado" diz: *"Xero
(sistema contábil: contas, faturas e transações bancárias do mês)."* Um
contador que lê o pacote precisa saber que o registro foi montado a partir de
documentos mais linhas bancárias, não exportado como um só relatório.

Campos principais:

| Campo | Observações |
|---|---|
| `date` | Data do documento ou da linha bancária |
| `status` | `AUTHORISED` (aprovado, em aberto), `PAID`, `DRAFT`, `VOIDED`. Rascunhos ficam fora do fechamento |
| `contact.name` | Fornecedor ou cliente |
| `total` | Total do documento; compare com o valor da linha bancária na correspondência |
| `account_code` | Conta contábil de cada linha |
| `line_item_cardinality` | Número de linhas do documento. Acima de 1 significa divisão |
| `has_attachments` | Presente só com `include_line_items=true` |
| `is_reconciled` (linha bancária) | Se a linha do extrato foi associada a um documento |

---

## O sinal de "precisa de atenção": linhas bancárias não conciliadas, não itens sem categoria

O Xero exige um código de conta quando uma linha bancária é conciliada, então as
categorias do QuickBooks ("Uncategorized Expense", "Ask My Accountant") não
surgem. O sinal equivalente são as **linhas bancárias ainda não conciliadas no fim do mês**:
dinheiro que se moveu, mas não foi associado a uma conta, fatura ou transação de
gasto/recebimento.

A Etapa 2 em um sistema contábil Xero relata:

```
Linhas bancárias não conciliadas:   14 linhas, AUD 6,240 em 2 contas
```

e as lista para o dono conciliar no Xero antes de o fechamento avançar.
A linha "Precisa de atenção" do bloco de resumo da Etapa 6 traz essa contagem.

Não apresente uma linha não conciliada como erro. É trabalho ainda não feito,
e o dono pode ter um motivo (um repasse ainda não dividido, uma conta de fornecedor ainda
não lançada). Cite, conte e deixe-o decidir.

---

## Detecção de duplicatas: percorra documentos, não linhas bancárias

Uma conta lançada duas vezes no Xero fica como dois documentos `AUTHORISED` e produz
**nenhuma linha bancária até que um deles seja pago**. Uma busca de duplicatas do lado bancário não
consegue vê-la. Em um sistema contábil Xero, a Etapa 4 percorre contas e faturas:

Sinalize um par como duplicata suspeita quando os quatro valerem:

- O mesmo `contact.name`
- O mesmo `total` (até 0.01 de diferença na moeda do negócio)
- Datas com até 5 dias corridos de intervalo
- Os dois em aberto (`AUTHORISED`), ou um em aberto e um pago dentro da janela

Apresente os pares ao dono exatamente como faz o caminho do QuickBooks. Contas semanais
recorrentes do mesmo fornecedor são o falso positivo usual.

**Divisões são um só documento.** Uma conta com várias linhas é um documento
com `line_item_cardinality` acima de 1. A regra do QuickBooks "agrupe por `TxnID`
antes de comparar" equivale aqui a "compare documentos, nunca linhas". Duas linhas de
uma conta nunca são um par duplicado.

---

## Comprovantes: verifique primeiro o documento, depois a pasta

O Xero guarda os anexos na conta ou na fatura. Antes de percorrer uma pasta de
comprovantes (Etapa 5), leia `has_attachments` em cada documento de despesa acima do
limite de atenção. Ele só é devolvido quando `include_line_items=true` é
passado a `get_bills` e `get_invoices`; sem esse parâmetro o campo não
aparece e todo documento parece estar sem comprovante.

- `has_attachments = true` → "comprovante registrado (Xero)"
- `false` → recorra à busca na pasta e depois a perguntar ao dono

Pagamentos feitos direto do extrato sem uma conta por trás (uma
transação spend-money) não têm documento a que anexar. Trate-os como uma
despesa do QuickBooks sem anexo.

---

## Repasses dos processadores: o repasse já é uma linha do sistema contábil

Clientes do Xero costumam receber repasses do Square, Stripe e PayPal por um
extrato bancário integrado. O repasse, portanto, já está no sistema contábil como linha bancária, e
a questão da conciliação é se essa linha foi associada, não
se existe uma linha no sistema contábil.

A Etapa 3 em um sistema contábil Xero:

1. Entre as transações bancárias não conciliadas, ache linhas cujo beneficiário ou
   referência cite um processador (Square, Stripe, PayPal, Shopify Payments).
2. Liste-as por processador como os itens de ação: *"Stripe: 4 repasses,
   AUD 3,180, não conciliados."*
3. Compare as linhas conciliadas de processadores com o relatório de liquidação
   deles, líquido com líquido como sempre, para verificar as tarifas. Mantenha o caminho do CSV de liquidação
   para um processador sem extrato integrado ou quando o dono quiser conferir as tarifas.

Um repasse de processador sem nenhuma linha bancária (extrato não configurado ou um banco
manual) recorre à correspondência por CSV de
[repasses-do-paypal.md](repasses-do-paypal.md).

---

## País, moeda e exercício

`get_organisation_info` devolve a moeda base e o país da organização;
`get_organisation_financial_year` devolve o fim do exercício. Leia-os uma vez no
início do fechamento se o contexto do negócio ainda não os trouxer
e use-os para:

- Todo valor do pacote (`AUD 12,400`, nunca `$`)
- Os limites 0.50 / 0.01 / 25, que estão na moeda base
- Se a Etapa 9 oferece `/preparar-impostos` (só EUA)

A regra é `../../../compartilhado/moeda-e-pais.md`.

---

## Quando falta um conector — Xero não conectado ou não autorizado

Siga este caminho só quando nenhum registro do Xero funcionar. Um `pequenos-negocios:xero` não autorizado
ao lado do Xero ativo do próprio dono está conectado: chame o registro do dono
(`../../../compartilhado/neutralidade-de-conectores.md`, "Um conector, dois registros").

Peça **duas exportações** do Xero: o relatório **Profit and Loss** do
mês e o relatório **Account Transactions** com todas as contas selecionadas no
mesmo período. Um não contém o outro. O relatório Account Transactions
é o registro; linhas não conciliadas não aparecem nele, então peça ao
dono a contagem de não conciliadas da tela de conciliação bancária como
terceiro item, ou diga no pacote que ela não estava disponível.

---

## Paginação e limites

Cada leitura devolve uma página. Peça o mês em uma chamada por conta bancária e
uma por tipo de documento, e pagine até a resposta dizer que não há mais nada.
Não pare na primeira página dando o registro como completo.
