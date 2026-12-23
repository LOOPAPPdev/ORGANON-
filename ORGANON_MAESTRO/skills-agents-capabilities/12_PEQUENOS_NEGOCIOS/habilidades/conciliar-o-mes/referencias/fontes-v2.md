# Mais fontes

Mais sistemas conciliados. A mesma sequência de fechamento, o mesmo pacote.

---

## Sistema contábil — o que estiver conectado

Os sistemas contábeis são equivalentes (`../../../compartilhado/neutralidade-de-conectores.md`). O que estiver conectado roda o fechamento.

| Fonte | O que fornece |
|---|---|
| MYOB | Resultado, saldos a receber e a pagar, totais de vendas. Sem saldos bancários: o lado bancário vem de um extrato enviado |
| NetSuite | Resultado e registro por relatórios e SuiteQL. Comum na ponta maior do segmento |
| QuickBooks | Resultado e lista de transações; correspondência em [conciliar-quickbooks.md](conciliar-quickbooks.md) |
| Xero | Resultado, contas, faturas, fila de transações bancárias; correspondência em [conciliar-xero.md](conciliar-xero.md) |
| Zoho Books | Faturas, despesas, pedidos de compra, pagamentos de clientes, saldos bancários e de caixa com contagem de itens sem categoria por conta. Sem objeto de conta a pagar, sem extrato bancário, sem endpoints de relatórios: o resultado e o extrato vêm como exportações; correspondência em [conciliar-zoho-books.md](conciliar-zoho-books.md) |

**Dois sistemas contábeis conectados: leia os dois, totalize por um.** Pergunte qual guarda a contabilidade que está sendo fechada e cite-o no pacote como a fonte oficial. Leia o outro pelo que apenas ele guarda (um extrato que falta ao primeiro, um registro de contas), mas todo total, e a própria conciliação, roda sobre o sistema citado. Nunca concilie com os dois e nunca some um número entre eles: isso conta em dobro.

---

## Conciliação de repasses do Shopify

Uma frente de primeira classe e uma fonte comum de diferenças sem explicação.

A armadilha: um pedido, o repasse e as tarifas dele entram todos em datas diferentes e em valores diferentes. Conciliar o valor bruto dos pedidos com um repasse líquido nunca vai bater, e a diferença não é um erro.

Puxe três coisas separadamente:

- **Pedidos** — brutos, por data
- **Repasses** — líquidos, por data de liquidação
- **Tarifas e reembolsos** — a diferença entre os dois

Depois concilie repasse com banco e pedidos com receita. São duas conciliações diferentes, e confundi-las produz uma diferença fantasma todo mês.

Se a leitura de repasses falhar (os escopos do conector excluem o Shopify Payments), a frente de pedidos com receita ainda roda; a frente de repasse com banco usa o relatório de repasses que o dono exporta do Shopify ou é listada como não conciliada neste mês. Diga qual.

```
Shopify: USD 38,400 em pedidos, USD 36,910 repassados, USD 1,490 em tarifas e reembolsos.
Os repasses batem com o banco. As tarifas estão classificadas em tarifas de cartão.
```

---

## Ramp e Expensify

Gastos de cartão e detalhe de despesas. Fecham a lacuna entre o que de fato foi gasto e o que foi classificado.

Puxe as transações pendentes e as despesas não enviadas, e sinalize tudo que não estiver classificado como item em aberto no pacote de fechamento em vez de deixar sumir:

```
Itens em aberto:
  USD 4,180 em gastos de cartão no Ramp, 23 transações, ainda não classificadas
  USD 610 em relatórios do Expensify enviados, mas não aprovados
```

Um dono que fecha o mês sem ver isso fecha sobre um número errado.

Duas coisas a manter em mente ao puxá-los:

- **O Expensify é busca só de leitura.** Ele informa despesas, relatórios, comprovantes e estados de aprovação; não muda nada. O filtro de comprovante é o que revela a lacuna de comprovação: "USD 2,140 em 17 despesas sem comprovante anexado" é uma linha do pacote de fechamento que um contador vai mesmo usar.
- **O Ramp consegue gravar, e o fechamento não é onde ele grava.** Aprovar uma conta ou marcá-la como pronta para sincronizar pertence a `processar-contas-a-pagar`, por trás do ponto de aprovação de pagamento dela. Aqui, o Ramp é só leitura: gastos de cartão, situação das contas e saldos. Os reembolsos se sobrepõem aos do Expensify: conte-os uma vez.

---

## Folha — o que estiver conectado

Gusto e QuickBooks Payroll são equivalentes. A Etapa 5a lê os totais do mês no
que estiver conectado e os confere com a despesa de folha do sistema contábil.

**Gusto.** Duas leituras:

| Leitura | Parâmetros | Campos usados |
|---|---|---|
| `list_payrolls` | `include=totals`; filtre por `check_date` dentro do mês (a lista também pode trazer `pay_period.start_date` / `end_date`) | `totals.gross_pay`, `totals.employer_taxes`, `totals.employee_taxes`, `totals.net_pay`, `check_date` |
| `list_contractor_payments` | `start_date`, `end_date` = primeiro e último dia do mês; `group_by_date=true` | `total.wages`, `total.reimbursements` |

Mantenha só folhas processadas; uma execução não processada na lista é um plano, não um
pagamento, e pertence a `preparar-folha`. Os pagamentos a prestadores cobrem só
prestadores dos EUA: diga isso na nota de rodapé quando a linha não for zero, e diga que ela
não existe quando o negócio paga prestadores internacionais.

**QuickBooks Payroll.** `qbo_payroll_get_company_last_payroll_run` devolve a
execução mais recente com os totais; as execuções anteriores do mês estão na exportação do
resumo da folha. Confirme os nomes dos campos antes do primeiro fechamento.

**A conferência cruzada.** Pagamento líquido + impostos do empregador + salários de prestadores, comparados às
linhas de despesa de folha do sistema contábil no mês:

```
Folha (Gusto): 2 execuções, GBP 18,420 brutos, GBP 1,660 de impostos do empregador,
GBP 14,210 líquidos. Prestadores: GBP 2,400.
Despesa de folha no sistema contábil: GBP 18,270. Diferença GBP 150 — a execução de 28 de mar foi lançada em abril.
```

**O que nunca entra no pacote:** nomes de funcionários, taxas, horas, descontos,
endereços residenciais ou qualquer valor por pessoa. O conector os devolve; o
fechamento não precisa deles e não os reproduz.

---

## O que não muda

- A sequência da conciliação, a narrativa do resultado e o formato do pacote de fechamento
- A detecção de duplicatas e o tratamento de transações divididas
- O caminho de envio de CSV e de extrato, que ainda produz um fechamento completo
- Nunca invente um número. Uma fonte indisponível é citada como indisponível, e o pacote diz isso

---

## Citar as fontes no pacote

O pacote de fechamento é encaminhado a contadores e credores. Precisa dizer com que foi montado e o que não estava disponível:

```
Conciliado: Xero (sistema contábil: contas, faturas e transações bancárias), Shopify
(repasses), PayPal, Ramp (cartões).
Não disponível: Stripe — a autorização expirou em 24 de jul. A atividade do Stripe não está incluída
neste fechamento.
```

Cite o sistema contábil e, quando o registro dele foi montado em partes, diga quais partes.

A segunda linha protege o dono. Um pacote de fechamento que omite um processador em silêncio é pior do que um que diz que o omitiu.
