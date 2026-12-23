# Armadilhas

Erros comuns e casos-limite do fechamento do mês. Cada entrada traz o padrão,
o motivo de importar e um exemplo Errado / Certo.

---

## Armadilha: sinalizar transações divididas como duplicatas

**Por que importa:** uma única compra dividida entre várias categorias contábeis aparece
como várias linhas em uma exportação do QuickBooks: mesmo fornecedor, mesma data, valores diferentes.
Sinalizá-las como duplicatas manda o dono procurar o que não existe.

### ✗ Errado

> Sinalizadas como duplicata: Office Depot USD 47.50 em 12 de março e Office Depot USD 62.50
> em 12 de março — mesmo fornecedor, mesma data.

As duas linhas têm o mesmo `TxnID`: são divisões de uma compra de USD 110 entre
"Office Supplies" e "Equipment".

### ✓ Certo

Antes de sinalizar duplicatas, agrupe as linhas pelo ID de transação do sistema contábil (`TxnID` no
QuickBooks). Compare só transações com IDs distintos. Divisões da mesma
transação nunca são duplicatas. No Xero, uma divisão é um documento cujo
`line_item_cardinality` é maior que 1: compare documentos, nunca linhas.

---

## Armadilha: procurar duplicatas nas linhas bancárias em um sistema contábil Xero

**Por que importa:** uma conta lançada duas vezes no Xero fica como dois documentos em aberto e
não produz linha bancária até que uma seja paga. Uma busca do lado bancário informa que está tudo
limpo enquanto a duplicata espera para ser paga em dobro.

### ✗ Errado

> Percorri 212 transações bancárias do mês. Nenhum par duplicado encontrado.

A duplicata está na lista de contas, não no extrato bancário.

### ✓ Certo

Em um sistema contábil Xero, percorra contas e faturas: mesmo contato, mesmo total, em até 5
dias, as duas em aberto ou uma já paga dentro da janela (o caso de paga uma vez e prestes a ser
paga de novo é o que custa caro). Diga o que foi percorrido ("contas e faturas, não linhas bancárias") para
que o dono saiba o que o resultado limpo cobre. Correspondência em
[conciliar-xero.md](conciliar-xero.md).

---

## Armadilha: tratar um reembolso como liquidação ausente

**Por que importa:** um reembolso do PayPal aparece como transação negativa no
relatório de liquidação. Se você o tratar como saída sem correspondência, vai sinalizar um
reembolso legítimo como problema.

### ✗ Errado

> Sinalizado: saída do PayPal de –USD 89.00 em 18 de março não tem depósito correspondente no QB.
> Possível transação ausente.

Os –USD 89.00 são um reembolso a um cliente. Devem corresponder a uma nota de crédito do QB, não
a um depósito.

### ✓ Certo

Separe entradas (positivas) de saídas (negativas) antes de conciliar. Compare
valores negativos do processador com notas de crédito ou transações de reembolso do QB, não com
depósitos. Só sinalize um negativo sem correspondência se não existir nota de crédito no QB.

---

## Armadilha: comparar o valor bruto do PayPal com o depósito líquido no QB

**Por que importa:** o QuickBooks muitas vezes registra o depósito bancário líquido (depois das tarifas
do PayPal), mas o relatório de transações do PayPal mostra o valor bruto da venda. Comparar
bruto com líquido sempre mostra uma diferença igual à tarifa.

### ✗ Errado

> Diferença: liquidação do PayPal USD 500.00, depósito no QB USD 484.80 — diferença de USD 15.20.
> Sinalizada como erro de conciliação.

Os USD 15.20 são a tarifa de processamento de 3.04% do PayPal. É esperado e correto.

### ✓ Certo

Use o campo de **repasse líquido** do relatório de liquidação do PayPal
(`transaction_info.transaction_amount.value` menos
`transaction_info.fee_amount.value`) ao comparar com o depósito bancário do QB.
Se a diferença for < USD 0.50 depois do ajuste da tarifa, marque como RECONCILED.

---

## Armadilha: passar da Etapa 6 com alertas não resolvidos

**Por que importa:** o pacote de fechamento é o artefato final que o dono arquiva ou
entrega ao contador. Exportá-lo com alertas em aberto grava erros no
registro.

### ✗ Errado

> O dono não respondeu sobre as 3 transações sem categoria. Gerando
> o pacote de fechamento agora para que ele tenha algo para ver.

### ✓ Certo

Espere no ponto de aprovação da Etapa 6 até o dono reconhecer todo alerta, seja
resolvendo ("classifique isto como material de escritório"), seja adiando explicitamente
("marque esse como 'revisar depois'"). Só então exporte. Os itens em aberto que o dono
adiou devem aparecer na aba Itens de ação, não ser descartados em silêncio.
