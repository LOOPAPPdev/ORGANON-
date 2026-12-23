# Referência dos repasses de processadores de pagamento

## Conteúdo

- [PayPal](#paypal)
- [Square](#square)
- [Stripe](#stripe)
- [Lógica de conciliação (todos os processadores)](#lógica-de-conciliação-todos-os-processadores)

---

## PayPal

### Estrutura do relatório de liquidação

O conector do PayPal devolve um relatório **Transaction History** ou **Settlement**.
Campos principais:

| Campo | Observações |
|---|---|
| `transaction_info.transaction_id` | ID da transação no PayPal |
| `transaction_info.transaction_initiation_date` | Quando a transação ocorreu |
| `transaction_info.transaction_amount.value` | Valor bruto (positivo = dinheiro entrando) |
| `transaction_info.fee_amount.value` | Tarifa do PayPal (negativa) |
| `transaction_info.transaction_status` | Use só `S` (Success) e `P` (Pending) |
| `payer_info.email_address` | E-mail do cliente; útil na correspondência |

**Data do depósito e data da transação:** o PayPal agrupa os repasses. Uma venda de 28 de abril
pode só ser depositada em 2 de maio. Compare pela **data do depósito** ao conciliar com os
lançamentos bancários do QB, não pela data da transação.

**Reembolsos:** aparecem como valores negativos com `transaction_type` = `T1107` ou
`T1114`. Devem abater a venda original; não sinalize um reembolso como
diferença em relação ao registro do QB, a menos que não haja um crédito correspondente no QB.

**Retenções:** transações com situação `F` (Funds on Hold) ainda não foram depositadas.
Anote-as em separado: vão aparecer na liquidação do próximo mês.

---

## Square

### Estrutura do relatório de liquidação

O Square os chama de **Payouts**. Cada repasse cobre 1–2 dias úteis de vendas.

Campos principais da API Square Payouts:

| Campo | Observações |
|---|---|
| `id` | ID do repasse |
| `arrived_at` | Data em que o dinheiro chegou à conta bancária |
| `amount_money.amount` | Repasse líquido em centavos (já sem as tarifas do Square) |
| `status` | Use só a situação `PAID` na conciliação |

**Tarifas:** o Square desconta as tarifas antes do repasse, então `amount_money.amount` é líquido.
Ao comparar com o QB, use o depósito bancário líquido, não o total bruto das vendas.

**Repasses no mesmo dia:** se o usuário tem o Square Instant Transfer, o dinheiro pode chegar na
data da transação. O padrão é o dia útil seguinte.

---

## Stripe

### Estrutura do relatório de liquidação

O Stripe os chama de **Payouts**. O conector do Stripe devolve os objetos de repasse mais
as transações de saldo dentro de cada repasse.

Campos principais:

| Campo | Observações |
|---|---|
| `id` | ID do repasse |
| `arrival_date` | Timestamp Unix da data de chegada ao banco |
| `amount` | Repasse líquido em centavos (tarifas já descontadas) |
| `status` | Use só `paid` na conciliação |

**Tarifas do Stripe:** como no Square, as tarifas são descontadas antes do repasse. Compare valores líquidos.

**Stripe Connect / contas de plataforma:** se o usuário opera uma plataforma no Stripe
Connect, os repasses de transferências individuais podem parecer incomuns. Peça ao usuário que confirme
o tipo de conta do Stripe se os padrões de repasse não corresponderem ao esperado.

---

## Lógica de conciliação (todos os processadores)

Use esta lógica para comparar depósitos dos processadores com depósitos bancários do QuickBooks:

```
para cada depósito do processador no mês-alvo:
    ache o depósito no QB em que:
        abs(QB.amount - processor.net_amount) < USD 0.50
        AND abs(QB.date - processor.arrival_date) <= 2 dias

    se houver correspondência:
        marque como RECONCILED
    senão, se abs(QB.amount - processor.net_amount) < USD 0.50 (só a data não coincide):
        sinalize como DATE_MISMATCH (em geral uma diferença de prazo — baixa prioridade)
    senão, se o depósito do processador não tiver correspondência alguma:
        sinalize como MISSING_IN_QB
    senão, se o depósito do QB não corresponder a nenhum registro de processador:
        sinalize como UNMATCHED_DEPOSIT (pode ser ACH, cheque ou outra receita)
```

**Negócios com vários processadores:** rode esta lógica de forma independente por processador e depois
reúna os alertas. Um depósito do QB que não corresponde ao PayPal pode ser, legitimamente, um
repasse do Square; não o sinalize até ter verificado todos os processadores conectados.
