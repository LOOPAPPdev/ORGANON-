# Mais fontes

Partes adicionais de dados no mesmo modelo de previsão. A lógica não muda; estas ampliam o que ela consegue ver.

Puxe tudo em um só lote paralelo. Uma previsão que consulta cinco sistemas em série é uma previsão que o dono deixa de esperar.

---

## Fontes contábeis — a que estiver conectada

Sistemas contábeis são equivalentes (`../../../compartilhado/neutralidade-de-conectores.md`). O que estiver conectado fornece as partes contábeis.

| Fonte | O que fornece |
|---|---|
| MYOB | **Só as partes de contas a receber e a pagar**: só leitura, sem saldos de banco ou caixa, e os relatórios alcançam três anos fiscais |
| NetSuite | Contas a receber, contas a pagar, custos fixos e saldo de caixa, por relatórios e SuiteQL |
| QuickBooks | Contas a receber por idade; contas a pagar em duas chamadas: a linha de contas a pagar do balanço para o total e `qbo_accounting_get_ap_aging_detail` com `due_before` no horizonte da previsão para o momento das saídas (linhas em faixas por vencimento, créditos separados); o resumo de contas a pagar por idade abate créditos de fornecedores e fica negativo, então nunca é a fonte, e uma chamada de detalhe sem limite estoura (Armadilha 1). Mais custos recorrentes e o balanço |
| Xero | Recebíveis por idade, contas, saldos de contas bancárias e o registro da organização (moeda, ano fiscal) |
| Zoho Books | Caixa de `list_bank_accounts` (`current_balance`, somado nas contas ativas); contas a receber de `list_invoices` `status=unpaid` com `due_date` por fatura (`response_option=1` para o saldo somado); contas a pagar de `list_purchase_orders` abertos mais `list_expenses` `status=unbilled`; o registro da organização por `get_organization`. **Sem objeto de conta a pagar e sem relatório de fluxo de caixa:** os custos fixos recorrentes vêm do dono ou de despesas recorrentes, e a previsão é montada com vencimentos de faturas e datas previstas de pedidos de compra, não com uma projeção contábil: diga isso na linha de fontes |

**Dois sistemas contábeis conectados: leia os dois, totalize por um.** Pergunte qual é a fonte oficial, diga qual na saída e tire dele todos os totais (saldo inicial, contas a receber, contas a pagar). Leia o outro só para o detalhe que apenas ele guarda. Nunca some o mesmo número de dois sistemas contábeis.

**O MYOB é o único sistema contábil que não consegue dar o saldo inicial.** Puxe dele contas a receber por idade, contas a pagar, totais de vendas e prazos padrão de pagamento; depois peça ao dono o saldo bancário ou tire-o de um processador. Abrir a previsão com "sem saldo inicial — só variação líquida" é o resultado honesto quando ninguém pode fornecer um.

Do sistema contábil: contas a receber por idade com vencimentos, contas a pagar com vencimentos, custos fixos recorrentes e o saldo de caixa.

---

## Shopify — prazo das entradas

Para um comércio, esta costuma ser a maior entrada individual, e ela não chega quando o pedido chega.

Puxe pedidos, repasses e o calendário de repasses. O intervalo entre a data do pedido e a do repasse é o que importa: um negócio com USD 40,000 em pedidos nesta semana e dois dias de atraso no repasse tem um quadro de 30 dias muito diferente de outro com ciclo semanal.

Modele as datas dos repasses, não as dos pedidos. Usar as datas dos pedidos faz uma previsão otimista exatamente pelo atraso do repasse, todas as vezes.

**Os repasses podem não ser legíveis.** As permissões do conector do Shopify excluem o Shopify Payments, então as leituras de repasses falham enquanto as de pedidos funcionam. Quando isso acontecer, peça ao dono o calendário de repasses (diário, semanal, o atraso em dias), modele com isso e diga na linha de Fontes que o prazo veio do dono. Nunca deduza um atraso de repasse das datas dos pedidos nem do costume de outra loja.

---

## Ramp — o gasto que ainda não chegou

O motivo mais comum de uma previsão de caixa estar errada sem avisar: gasto de cartão já feito, mas ainda não classificado na contabilidade.

Puxe as transações de cartão em aberto e as despesas não enviadas. Acrescente-as como saída conhecida mesmo quando ainda não têm lançamento contábil.

**O Ramp também responde à pergunta do saldo inicial.** Ele expõe os saldos das contas empresarial e de tesouraria, com histórico. Para um dono que usa o Ramp como banco, isso transforma "quanto há na conta agora" de uma pergunta em um número com fonte, que é a diferença entre uma resposta sobre a folha e um palpite sobre a folha.

Reembolsos puxados do Ramp também podem estar na ferramenta de despesas do dono (Expensify). Conte-os uma vez.

Diga o que foi acrescentado e de onde veio:

```
As saídas incluem USD 4,180 de gasto de cartão do Ramp que ainda não chegaram ao
QuickBooks. Sem eles, esta previsão estaria otimista em cerca de USD 4k.
```

Essa frase costuma ser a linha mais útil da saída.

---

## O que não muda

- As faixas de confiança ainda vêm da variação histórica de pagamento de cada cliente
- Os alertas de risco ainda citam o cliente específico, o valor e os dias de atraso
- O caminho por CSV continua plenamente aceito e produz a mesma previsão
- Nunca invente um número. Uma fonte que não retornou nada é relatada pelo nome como indisponível

---

## Como relatar as fontes

Diga sempre com o que a previsão foi feita. Os donos levam isto a credores, e "baseada no QuickBooks e nos repasses do Shopify até 27 de julho" é o que a torna defensável.

Liste também o que não estava disponível:

```
Feita com: QuickBooks (contas a receber, contas a pagar, custos fixos), Shopify (prazo dos
repasses), Ramp (gasto de cartão não classificado).
Não disponível nesta execução: Stripe — autenticação expirada. Qualquer receita do Stripe
está faltando nestas entradas.
```

A segunda metade importa mais que a primeira. Um dono que sabe o que falta pode julgar o número. Um que não sabe vai confiar nele por completo.
