# Exemplo resolvido — prever-fluxo-de-caixa

**Situação:** pequeno negócio de serviços. QuickBooks + PayPal conectados. Três
clientes ativos, folha mensal, aluguel do escritório.

---

## Dados de entrada (puxados dos conectores)

**Contas a receber por idade (QuickBooks):**

| Cliente        | Fatura  | Valor       | Vencimento | Dias em aberto   |
|----------------|---------|----------|------------|------------------|
| Acme Corp      | INV-112 | USD 8,400   | 10 abr     | 12               |
| BlueSky LLC    | INV-108 | USD 14,200  | 22 abr     | 0                |
| Crestwood Inc  | INV-115 | USD 6,000   | 5 mai      | —                |

**Atraso histórico de pagamento (dos repasses do PayPal):**

| Cliente        | Atraso médio | Desvio padrão | Pagamentos registrados |
|----------------|----------|---------|--------------------|
| Acme Corp      | 18 dias  | 4 dias  | 11                 |
| BlueSky LLC    | 7 dias   | 2 dias  | 8                  |
| Crestwood Inc  | 12 dias  | 5 dias  | 6                  |

**Custos fixos (contas a pagar recorrentes do QuickBooks):**
- Folha: USD 22,000 — cai em 15 de abril
- Aluguel: USD 3,200 — cai em 1º de maio
- Assinaturas de software: USD 480 — caem em 1º de maio

---

## Saída da Etapa 3 — datas de entrada ajustadas

| Cliente        | Valor da fatura | Data ajustada de recebimento | Observações              |
|----------------|---------------|-------------------|-----------------------------------|
| Acme Corp      | USD 8,400        | 28 abr            | Vence 10 abr + atraso médio de 18 dias |
| BlueSky LLC    | USD 14,200       | 29 abr            | Vence 22 abr + atraso médio de 7 dias |
| Crestwood Inc  | USD 6,000        | 17 mai            | Vence 5 mai + atraso médio de 12 dias |

---

## Saída da Etapa 4 — previsão de 30/60/90

Cálculo da faixa de confiança:
- Desvio padrão médio ponderado: 3.6 dias
- Atraso médio ponderado: 12.7 dias
- band_pct = 3.6 / 12.7 = **28.3%**

| Janela  | Entradas esperadas | Saídas esperadas | Líquido  | Baixo (−28%) | Alto (+28%) |
|---------|-----------------|-------------------|----------|------------|-------------|
| 0–30d   | USD 22,600         | USD 22,000           | +USD 600    | −USD 5,928    | +USD 7,128     |
| 31–60d  | USD 6,000          | USD 3,680            | +USD 2,320  | +USD 1,670    | +USD 2,970     |
| 61–90d  | USD 0              | USD 0                | USD 0       | —          | —           |

---

## Saída da Etapa 5 — riscos apontados

1. **Aperto na folha:** a folha (USD 22,000) cai em 15 de abril. Entradas da faixa baixa até
   14 de abril: USD 0 (os dois recebimentos caem em 28–29 de abril). Risco de falta: até USD 22,000.
   *Recomendação: confirme o prazo dos recebíveis com Acme e BlueSky antes de 14 de abril.*

2. **Risco de cliente que atrasa:** a Acme Corp costuma pagar com 18 dias de atraso. A fatura de USD 8,400
   dela (vence 10 abr) passa para 28 de abril, depois da folha.

---

## Saída da Etapa 6 — resumo na conversa

```
Previsão de fluxo de caixa — 23 abr → 21 jul 2026
Fontes: QuickBooks, PayPal

                 Esperado    Baixo       Alto
Líquido 30 dias: +USD 600      −USD 5,928    +USD 7,128
Líquido 60 dias: +USD 2,320    +USD 1,670    +USD 2,970
Líquido 90 dias: USD 0         —          —

⚠ 2 riscos apontados:
  • Aperto na folha: a folha de USD 22K cai em 15 abr; os recebimentos só entram em
    28–29 abr. Risco de falta na faixa baixa: até USD 22,000.
  • Cliente que atrasa: Acme Corp (atraso médio de 18 dias) leva USD 8,400 para depois da folha.

Faixa de confiança: ±28% (com base na variação histórica de pagamento de 3 clientes).

Esta previsão se baseia nas contas a receber/pagar do QuickBooks e no histórico de repasses
do PayPal. Ela não substitui orientação contábil: confirme com seu contador
antes de tomar decisões de financiamento.
```

**XLSX:** `cash-flow-snapshot-2026-04-23.xlsx` — abas Resumo / Detalhe / Riscos.
