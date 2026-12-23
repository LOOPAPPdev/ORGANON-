# Armadilhas — prever-fluxo-de-caixa

Casos-limite e modos de falha de conectores conhecidos.

---

## 1. As contas a receber por idade do QuickBooks incluem faturas já recebidas

**Errado:** incluir faturas totalmente pagas do relatório de contas a receber por idade infla as
projeções de entrada. O QuickBooks às vezes mostra faturas com saldo de USD 0 nas exportações por idade.

**Certo:** filtre as linhas por `balance_due > 0` antes de calcular as entradas. Se o
conector não expuser balance_due, subtraia do total da fatura as liquidações conhecidas de
PayPal/Stripe antes de incluí-la.

---

## 2. O atraso do repasse do PayPal varia por tipo de transação

**Errado:** supor que todo recebimento do PayPal é repassado em 1–2 dias úteis. O PayPal retém
valores de forma diferente em contestações, vendedores novos e transações de alto valor; usar
uma suposição fixa de repasse produz prazos de entrada confiantes demais.

**Certo:** calcule o atraso do repasse com pares reais de `transaction_date` → `completed_date`
do histórico de transações do PayPal. Use a média e o desvio padrão calculados por
cliente ou por tipo de transação.

---

## 3. Os nomes das colunas de CSV variam entre exportações contábeis

**Errado:** exigir nomes exatos de colunas, como "Date", "Amount", "Type". As exportações CSV do
QuickBooks usam "Transaction Date", "Amount", "Transaction Type". O Wave usa
"Date", "Amount", "Account Type". Uma leitura rígida falha em silêncio.

**Certo:** associe os cabeçalhos por semelhança (date → transaction date → txn date;
amount → debit/credit; type → category → account type). Mostre a linha de cabeçalho
ao usuário e confirme a correspondência antes de calcular: uma pergunta vale mais que uma
previsão errada em silêncio.

---

## 4. Custos fixos escondidos em lançamentos avulsos de contas a pagar

**Errado:** puxar só os itens marcados como "recorrentes" no QuickBooks.
Muitas pequenas e médias empresas não marcam custos fixos com consistência: o aluguel pode aparecer como uma conta
avulsa de fornecedor a cada mês.

**Certo:** procure lançamentos de contas a pagar que apareçam em 3+ meses seguidos com o mesmo
fornecedor e valor parecido (±10%). Trate-os como custos fixos recorrentes na
previsão. Mostre a lista ao usuário: "Estou tratando estes como custos fixos
mensais. Está certo?"

---

## 5. A fórmula da faixa de confiança quebra quando o atraso médio é zero

**Errado:** dividir o desvio padrão por um atraso médio de 0 (ex.: clientes de pagamento imediato,
como no ponto de venda do Square) produz um erro de divisão por zero ou uma faixa infinita.

**Certo:** se o atraso médio for ≤ 1 dia, defina band_pct em 5% (variação baixa, repasse
quase imediato). Não tente a divisão.
