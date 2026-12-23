# QuickBooks — Referência de conciliação

## Relatórios a puxar

### Resultado (Profit & Loss)

Use o relatório **Profit and Loss** pelo conector do QuickBooks:
- Intervalo de datas: do primeiro ao último dia do mês-alvo
- Regime contábil: **competência**, a menos que o usuário tenha dito que usa regime de caixa
- Inclua todas as contas

Campos principais usados adiante:
| Campo | Observações |
|---|---|
| `TotalRevenue` | Receita total |
| `GrossProfit` | Receita menos CMV |
| `GrossProfitMargin` | Calcule como GrossProfit / TotalRevenue |
| `NetIncome` | Resultado final |
| `TotalExpenses` | Subtotal de despesas operacionais |

### Registro de transações

Puxe o relatório **Transaction List by Date**, ou equivalente, do mês-alvo.
É o detalhe por linha usado para sinalizar itens sem categoria e detectar duplicatas.

Campos principais:
| Campo | Observações |
|---|---|
| `TxnDate` | Data da transação (não a do lançamento) |
| `TxnType` | Invoice, Payment, Expense, Deposit etc. |
| `Amount` | Positivo = receita, negativo = despesa na maioria das exportações do QB |
| `AccountRef.name` | A categoria da conta contábil |
| `EntityRef.name` | Nome do fornecedor ou cliente |
| `Memo` | Descrição em texto livre |
| `AttachmentCount` | > 0 significa que há um comprovante anexado no QB |

## Identificar transações sem categoria

Sinalize uma transação como sem categoria se `AccountRef.name` for qualquer um destes:
- "Uncategorized Income"
- "Uncategorized Expense"
- "Uncategorized Asset"
- em branco / nulo
- "Ask My Accountant" (a categoria "não sei" embutida no QB)

## Paginação

A API do QB devolve no máximo 1,000 linhas por requisição. Em negócios com alto
volume de transações, pagine com os parâmetros `startPosition` e `maxResults`.
Peça em lotes de 500 linhas para ficar com segurança abaixo do limite.

## Problemas comuns de dados

**Transações divididas** — uma única compra dividida entre várias categorias aparece como
várias linhas com a mesma data e o mesmo fornecedor, mas valores diferentes. NÃO são
duplicatas. Antes de sinalizar duplicatas, agrupe as linhas por `TxnID`: linhas com o mesmo ID
são divisões de uma transação.

**Extrato bancário e lançamentos manuais** — transações do extrato têm `PrivateNote` definido como
"bank feed" ou algo parecido. Lançamentos manuais muitas vezes não têm descrição. Nenhum dos dois é sinal de
problema por si só, mas ajuda a explicar por que uma transação pode não ter comprovante.

**Transações do PayPal que já estão no QB** — se o usuário tem a sincronização automática
PayPal-QB ativada, as transações do PayPal já aparecem no registro. Não as conte em dobro
na conciliação (Etapa 3). Verifique se as linhas de depósito do QB trazem
"PayPal" na conta ou na descrição antes de comparar.

**Transações de adiantamento / sinal** — o sinal de um cliente não é receita até o
trabalho ser entregue. Se o usuário usa regime de caixa, essa distinção importa
menos, mas sinalize para ciência dele toda transação grande do tipo Deposit sem uma Invoice
correspondente.
