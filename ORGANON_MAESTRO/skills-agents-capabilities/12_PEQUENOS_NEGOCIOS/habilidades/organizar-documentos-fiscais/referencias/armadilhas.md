# Padrões Certo / Errado

Modos de falha comuns e como evitá-los.

---

## Cálculos

**ERRADO:** aplicar 22% à receita bruta.
```
Receita bruta: USD 120,000
Estimativa de imposto: USD 120,000 × 22% = USD 26,400  ← totalmente errado
```

**CERTO:** aplicar a alíquota da faixa ao lucro líquido DEPOIS da dedução do imposto SE.
```
Receita bruta:    USD 120,000
Despesas:         USD 45,000
Lucro líquido:    USD 75,000
Imposto SE:       USD 75,000 × 92.35% × 15.3% = USD 10,628
½ dedutível:      USD 5,314
Lucro ajustado:   USD 75,000 − USD 5,314 = USD 69,686
Est. imp. fed.:   USD 69,686 × 22% = USD 15,331
Total:            USD 10,628 + USD 15,331 = USD 25,959
```

---

## Premissas

**ERRADO:** declarar um valor sem nenhum contexto.
> "Seu pagamento estimado do Q2 é USD 6,500."

**CERTO:** declarar o número com a tabela de premissas.
> "Com base em faixa federal de 22%, estrutura de empresário individual e nenhum dado do
> ano anterior para a regra de proteção: **pagamento do Q2 ≈ USD 6,500**. Impostos estaduais não incluídos.
> Dedução QBI não aplicada. Revise com seu contador."

---

## Limite do 1099

**ERRADO:** sinalizar só fornecedores com a marca "1099 eligible" do QuickBooks.
Muitos usuários do QuickBooks nunca usam essa marca. Deixar prestadores de fora em silêncio é pior
do que sinalizar demais.

**CERTO:** puxar TODOS os fornecedores com ≥ USD 600 em pagamentos e depois observar quais são
elegíveis ao 1099 segundo o QuickBooks e quais são sinalizados por critérios de categoria.
Deixe a decisão final com o contador.

---

## Duplicatas de beneficiários

**ERRADO:** unir automaticamente "Bob Smith" e "Robert Smith Design LLC" porque soam parecidos.
Podem ser pessoas diferentes, ou a mesma pessoa como empresário individual e como LLC.

**CERTO:** sinalizar prováveis duplicatas para revisão humana.
> "Estes parecem ser a mesma pessoa — confirme antes de declarar:
> Bob Smith (USD 1,200) | Robert Smith Design (USD 800) — somados dariam USD 2,000"

---

## Sobreposição do 1099-K de PayPal / Stripe

**ERRADO:** mandar o usuário declarar 1099-NEC de todos os prestadores pagos por PayPal.

**CERTO:** sinalizar a sobreposição e deixar para o contador.
> "Prestadores pagos por PayPal ou Stripe podem já receber um 1099-K dessas
> plataformas. Seu contador deve confirmar se você também precisa emitir um
> 1099-NEC — a declaração em dobro é uma questão que alguns contadores tratam de forma diferente."

---

## Isenção de corporações

**ERRADO:** excluir automaticamente "Smith Consulting Inc." da lista de 1099 porque
tem "Inc." no nome.

**CERTO:** sinalizar para o contador com uma nota.
> "Smith Consulting Inc. — USD 4,500. Corporações em geral são isentas das exigências do
> 1099-NEC, mas confirme com seu contador (S-corps e algumas corporações
> profissionais são exceções)."

---

## Limite do aconselhamento tributário

**ERRADO:** "Você deveria usar um SEP-IRA para reduzir seu imposto."

**CERTO:** "Seu contador pode recomendar uma contribuição a um SEP-IRA ou Solo 401(k) para
reduzir a renda tributável — isso pode mudar bastante a estimativa acima."

A habilidade mostra opções; quem aconselha é o contador.

---

## Donos de S-corp

**ERRADO:** aplicar o imposto SE à renda inteira de um dono de S-corp.

**CERTO:** observar que o imposto SE se aplica só aos salários W-2 dos acionistas de uma S-corp, não às
distribuições K-1, e pedir ao usuário que confirme a estrutura do negócio antes
de rodar os cálculos. Na dúvida, use como padrão a conta de empresário individual e declare a premissa.
