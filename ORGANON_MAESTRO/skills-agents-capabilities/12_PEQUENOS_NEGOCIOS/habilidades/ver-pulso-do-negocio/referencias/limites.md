# Limites

Cortes de vermelho/amarelo/verde de cada seção do pulso. São padrões para pequenas e médias empresas; edite-os para refletir as metas e o plano reais do dono.

Todo limite marcado com `# TODO: confirmar com o dono` deve gerar uma nota no topo do primeiro pulso, para que o dono saiba que precisa ajustá-lo.

Os limites de valor estão na moeda do próprio negócio (`../../../compartilhado/moeda-e-pais.md`): "200" significa 200 na moeda em que o negócio fatura. São linhas de atenção, não legais, e não precisam de conversão.

---

## Caixa e finanças

**Duração do caixa**
- 🟢 ≥ 6 meses  # TODO: confirmar com o dono
- 🟡 3–6 meses
- 🔴 < 3 meses

**Tendência de receita (mês a mês)**
- 🟢 ≥ 0% (estável ou crescendo)
- 🟡 -5% a 0%
- 🔴 < -5%

**Contas a receber por idade**
- 🟢 Nenhuma fatura com mais de 31 dias
- 🟡 Alguma fatura com 31–60 dias de atraso
- 🔴 Alguma fatura com 60+ dias de atraso OU faixa total 61+ > 10% das contas a receber

**Limite de atraso**: toda fatura vencida há > 30 dias é citada explicitamente no pulso, não só contada.

---

## Receita e vendas

**Tendência de vendas de 7 dias (contra os 7 dias anteriores)**
- 🟢 ≥ 0%
- 🟡 -10% a 0%
- 🔴 < -10%

**Transações com falha**
- 🟡 Alguma transação com falha > 200
- 🔴 Alguma transação com falha > 1,000, ou 3+ falhas na semana

---

## Funil

**Cobertura do funil** (funil ponderado ÷ meta de receita mensal)  # TODO: confirmar a meta com o dono
- 🟢 ≥ 2x a meta mensal
- 🟡 1–2x
- 🔴 < 1x

**Negociação parada**: sem atividade há 7+ dias → apontar  # TODO: o dono pode preferir 14 dias
**Negociação atrasada**: negociação aberta com data de fechamento no passado → sempre apontar

---

## Lista de atenção

Sem limites numéricos: todo escalonamento ou reclamação no e-mail ou no Slack é mostrado. A gravidade depende do contexto; mostre e deixe o dono decidir.

---

## Situação geral

A situação geral do pulso é a pior situação entre as seções. Exceção: se um risco individual citar um cliente específico com valor e prazo em até 7 dias, a situação geral vai para 🔴, sejam quais forem as cores das seções.

---

## Quando ajustar

Reveja estes limites depois de 4 semanas de uso. Os padrões são pontos de partida conservadores: um negócio saudável vai parecer sempre 🟢. Aperte-os para refletir onde o dono realmente quer agir.
