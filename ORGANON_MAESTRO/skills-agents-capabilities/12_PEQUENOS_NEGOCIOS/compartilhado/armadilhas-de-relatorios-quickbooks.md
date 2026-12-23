# Armadilhas de relatórios do QuickBooks

**Específico de um conector.** Este arquivo documenta o comportamento real de um conector;
é uma lista de armadilhas, não uma preferência a favor ou contra o QuickBooks
(`neutralidade-de-conectores.md`). Para MYOB, NetSuite e Xero,
a mesma disciplina de ler as linhas
quase certamente se aplica, mas nada aqui foi verificado neles.

Sete formas de uma ferramenta do QuickBooks entregar um número errado com segurança.
Toda habilidade que chama
qualquer ferramenta do QuickBooks (relatórios, contas por idade, folha) deve aplicar todas as regras daqui.

O tema: **a resposta de conveniência de uma ferramenta do QuickBooks (um objeto `summary`, uma
marcação de prontidão) não é confiável quando as linhas dizem outra coisa. Some as
linhas você mesmo e acredite na chamada que retornou linhas.**

---

## Armadilha 1 — uma chamada limitada informa a própria parte como se fosse o todo

Relatórios de contas por idade precisam ser limitados, ou estouram o limite de saída. Mas o
bloco `summary` de uma chamada limitada é calculado **só sobre as linhas que
voltaram**, e não é rotulado como parcial.

Medido na mesma contabilidade, no mesmo dia:

| Chamada | `summary.totalReceivables` | Clientes | Faixa 91+ |
|---|---|---|---|
| `top_n = 10` | USD 25,907.38 | 10 | USD 0 |
| sem `top_n` | USD 37,054.65 | 20 | USD 467.00 |

A chamada dos 10 maiores subestima os recebíveis em 30% e informa a faixa de 91 dias como
vazia. A única dívida realmente ruim (o cliente que a habilidade existe para
mostrar) some em silêncio. Nada na resposta diz que ela foi cortada.

**A regra.** Uma chamada limitada responde "quem são os maiores devedores", nunca
"qual é o total". Quando uma habilidade precisa de uma lista ordenada e de um total verdadeiro, faz
duas chamadas:

1. Uma chamada limitada para os nomes e a ordem.
2. Uma chamada separada para o total: a linha de contas a receber ou a pagar do balanço, que é
   sempre a contabilidade inteira e sempre pequena.

Nunca cite `summary.totalReceivables` nem `summary.totalPayables` de uma
chamada limitada. Se só a chamada limitada estiver disponível, rotule o valor como
"só os N maiores" no resultado e diga isso em voz alta.

## Armadilha 2 — o resumo do resultado informa despesas como zero

A resposta da demonstração de resultado traz um resumo no topo que discorda das
próprias linhas. Por exemplo:

- Linhas: `Expenses` soma `USD 984,590.63`
- Resumo: `totalExpenses: 0`, `summaryBreakdown.expenses: 0`
- Resumo: `grossProfit` igual à receita total, `grossProfitMargin: 100`

`netIncome` está correto, porque é calculado com o valor real das despesas. Por isso
o erro é invisível, a menos que uma habilidade leia `totalExpenses`, `grossProfit` ou
`grossProfitMargin` diretamente. E toda habilidade que faz isso relata um negócio
sem custos e com margem perfeita.

**A regra.** Tire receita, despesas e custo das vendas das linhas do relatório ou de
`monthlyBreakdown`, que também está correto. Trate `totalExpenses`, `grossProfit`
e `grossProfitMargin` do resumo como não preenchidos. Só `netIncome` e
`totalIncome` podem ser lidos do resumo.

**Conferência antes de publicar qualquer margem:** uma margem bruta de exatamente
100%, ou um negócio com zero despesas e receita real, significa que esta armadilha
disparou. Recalcule pelas linhas em vez de relatar.

## Armadilha 3 — vendas por cliente conta em dobro os clientes principais

O resumo de vendas por cliente retorna duas linhas para todo cliente que tem
subclientes: uma linha de resumo do cliente principal e uma linha de total
separada com o mesmo valor. A própria lista de maiores clientes do relatório contém as duas.

Lido sem cuidado, um cliente aparece duas vezes na ordem, e todo número de
concentração derivado disso fica inflado. Isso importa mais quando a concentração é
relatada a um conselho.

**A regra.** Descarte as linhas cujo tipo nos metadados as marca como total antes de
ordenar, somar ou calcular concentração. Mantenha a linha de resumo do cliente principal; ela é a
verdadeira. Vendas por **produto** não são afetadas: não têm estrutura de principal e subordinado.

---

## Armadilha 4 — vendas por produto ignora as datas pedidas

`qbo_accounting_get_sales_by_product_summary` aceita `startDate` e `endDate`
e depois os descarta. Retorna sempre o ano até agora, e avisa discretamente:
os dados trazem `"period": "This Year"` enquanto o pedido era de um
trimestre.

Mesma chamada, dois períodos diferentes:

| Período pedido | Retornado |
|---|---|
| 2026-04-01 → 2026-06-30 | USD 36,587.65, 22 unidades, `period: "This Year"` |
| 2026-01-01 → 2026-01-31 | USD 36,587.65, 22 unidades, `period: "This Year"` |

Idênticos até o centavo. Os parâmetros não fazem nada.

Isto é pior que um total errado, porque destrói toda comparação feita com
ele. Peça este trimestre e o anterior e você recebe o mesmo número duas vezes, então
**a taxa de crescimento de todo produto dá exatamente zero** e a tendência parece
estável, não importa o que aconteceu. Uma seção "melhores e piores do
trimestre" é, em silêncio, uma lista do ano até agora.

**A regra.** Nunca apresente este relatório como se cobrisse um período. Leia `period`
nos dados e rotule os valores com o que realmente voltou. Quando uma habilidade
precisar mesmo da receita por produto de um intervalo (uma revisão trimestral, um ciclo de
reposição, uma checagem de preço), busque em uma fonte que respeite datas (a lista de
faturas, ou o conjunto de dados de vendas do Shopify para a parte online) e diga qual foi usada.
Nunca relate crescimento de produto entre períodos com esta chamada.

---

## Armadilha 5 — o detalhe por produto cobre uma fração da receita

A mesma chamada retorna um produto, Wholesale Coffee, com USD 36,587.65. O resultado do
mesmo trimestre informa USD 971,794.04 de receita. **O relatório por produto cobre 3.8%
do negócio.** O resto é receita lançada sem detalhe de produto (depósitos,
lançamentos contábeis, vendas dos cafés) e é invisível em toda visão por produto.

Nada nos dados diz isso. `% of Sales` mostra `100.0%`, porque quer dizer
100% das linhas retornadas, não 100% da empresa.

**A regra.** Antes de raciocinar com qualquer divisão por produto, some-a e compare
com a receita do mesmo período. Quando a divisão cobre bem menos
que o resultado, diga que parte ela cobre antes da primeira conclusão:

> *"O detalhe por produto cobre USD 36,588 dos USD 971,794 do trimestre, cerca de 4%.
> Esta ordem descreve só a linha de atacado, não o negócio."*

Uma análise de margem, uma recomendação de preço ou uma seção "principais
produtos" para o conselho, feita com 4% da receita e dando a entender que descreve a empresa toda, é
o mesmo erro de uma margem bruta de 100%, chegando por outra porta.

---

## Armadilha 6 — o resumo de contas a pagar por idade abate créditos de fornecedores nas faixas

`qbo_accounting_get_ap_aging_summary` subtrai os créditos de um fornecedor (notas de
crédito, pagamentos a mais, devoluções) dentro das faixas de idade em vez de mostrá-los
à parte. Um fornecedor com um crédito grande deixa uma faixa inteira negativa,
e o total vencido do relatório vai junto. Por exemplo, um total vencido de
**USD -10,976.21**. A chamada de detalhe do mesmo dia
(`qbo_accounting_get_ap_aging_detail`) lista cada conta aberta e cada crédito em
linha própria, com o sinal certo.

**A regra.** O resumo não é fonte para nada, nem para uma
ordem: os totais por fornecedor já vêm abatidos, então um fornecedor com USD 2.4M
vencidos e um crédito de USD 1.5M aparece com USD 911k. Para saber o que está vencido, o que
vence esta semana, quanto se deve a um fornecedor e a quem se deve mais, leia o
relatório de detalhe e some as linhas você mesmo: contas por vencimento, créditos
separados e relatados como créditos. Limite a chamada (Armadilha 1): `due_before` para um
intervalo, `vendor_name` para um fornecedor; o total da contabilidade inteira é a linha de contas a pagar do
balanço. Um valor negativo em qualquer ponto de um resumo significa que esta armadilha
disparou; diga que o fornecedor tem um crédito em vez de relatar dinheiro vencido
negativo.

Esta é a irmã, nas contas a pagar, da regra "o total de um fornecedor é um valor líquido" de
`processar-contas-a-pagar`, que aplica a mesma leitura a qualquer fonte de contas por idade.

---

## Armadilha 7 — a prontidão da folha contradiz a lista de funcionários

`qbo_payroll_get_company_payroll_readiness` e `qbo_payroll_get_employees`
são respondidas por lugares diferentes, e discordam. Em uma mesma
empresa, no mesmo minuto:

| Chamada | Resposta |
|---|---|
| `qbo_payroll_get_employees` | `total_count: 50` |
| `qbo_payroll_get_company_payroll_readiness` | `has_employees: false`, `run_payroll_ready: false` |

Isto não é falta de dados (cinquenta funcionários voltaram); é a ferramenta de
prontidão informando um estado que a ferramenta irmã desmente. É uma falha diferente
da fonte de folha que simplesmente não retorna nada,
e `preparar-folha` trata as duas de formas diferentes.

**A regra.** Leia as duas chamadas. Tire a lista de pessoas da lista de funcionários, porque
é a chamada que retornou linhas. Nunca prepare uma folha enquanto a prontidão disser
que não está pronta, diga o que disser a lista. Conte as duas respostas ao dono em uma linha,
para que a contradição fique registrada, e leve-a ao conector em vez
de contorná-la.

---

## Também vale saber

**O custo das vendas pode vir vazio mesmo quando há custos.** Custos lançados em uma conta de
despesa operacional nunca chegam a `totalCogs`, então a margem bruta mostra 100% enquanto o
negócio claramente tem custos. Quando `totalCogs` é 0 e as despesas não são, diga que a
contabilidade não separa o custo das vendas, em vez de relatar uma margem de 100%.

**O conector não grava compras.** A área de gravação do QuickBooks é
só do lado das vendas: faturas, orçamentos, clientes, produtos, links de pagamento,
faturas recorrentes, folha. Não existe ferramenta para criar conta, criar fornecedor nem
criar despesa. Uma habilidade nunca deve oferecer lançar uma conta, criar um fornecedor
ou registrar uma despesa no QuickBooks: pode apenas lê-los e preparar o trabalho
em outro lugar.
