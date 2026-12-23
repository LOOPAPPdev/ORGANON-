# Formato da especificação do relatório

Todo relatório se resolve nesta estrutura antes de puxar qualquer dado. A especificação é o que fica salvo e é o que torna um relatório repetível.

---

## O formato

```
Nome do relatório: <curto, reconhecível pelo dono>
Recorrência:       avulsa | semanal | mensal | trimestral
Período:           <a janela que cada execução cobre>
Comparação:        <período anterior | mesmo período do ano passado | meta | nenhuma>
Agrupamento:       <dimensão, ou nenhum>

Métricas:
  <nome>  =  <fórmula>  [fonte]
  <nome>  =  <fórmula>  [fonte]

Fontes:            <conectores usados, ou "arquivo enviado">
Notas:             <o que o dono esclareceu>
```

---

## Exemplo resolvido 1 — o clássico

**O dono disse:** "Toda segunda: vendas por local contra o ano passado, contas a receber por idade, percentual de mão de obra."

```
Nome do relatório: Pacote operacional de segunda
Recorrência:       semanal, segunda-feira
Período:           últimos 7 dias
Comparação:        mesmos 7 dias do ano passado
Agrupamento:       local

Métricas:
  Vendas                     =  soma dos totais das faturas, sem imposto   [QuickBooks]
  Contas a receber por idade =  faturas abertas nas faixas 0-30 / 31-60 / 61+ dias de atraso   [QuickBooks]
  Percentual de mão de obra  =  despesa de folha / receita líquida         [QuickBooks]

Fontes:            QuickBooks
Notas:             Mão de obra medida contra a receita, não os custos totais (confirmado).
                   Contas a receber por idade é da empresa toda, não dividido por local.
```

Repare no que foi deduzido e no que foi perguntado. Métrica, agrupamento e comparação saíram direto da frase. Só o denominador da mão de obra e o agrupamento das contas a receber precisaram de pergunta.

---

## Exemplo resolvido 2 — sem conectores

**O dono disse:** "Preciso de um relatório mensal que mostre quais produtos dão mais dinheiro."

```
Nome do relatório: Lucratividade mensal por produto
Recorrência:       mensal, primeiro dia útil
Período:           mês anterior do calendário
Comparação:        mês anterior
Agrupamento:       produto

Métricas:
  Receita       =  soma dos totais de linha por SKU   [CSV de vendas enviado]
  Unidades      =  soma da quantidade por SKU         [CSV de vendas enviado]
  Margem bruta  =  (receita - CMV) / receita          [CSV de vendas enviado]

Fontes:            arquivo enviado — exportação mensal de vendas
Notas:             A coluna de CMV precisa constar da exportação. Se faltar, relate
                   só receita e unidades e diga que a margem está indisponível.
```

O caminho sem conector produz exatamente o mesmo formato de especificação. Nada no relatório é reduzido, exceto onde o próprio dado falta.

---

## Exemplo resolvido 3 — funil, várias fontes

**O dono disse:** "Me mostre todo mês como o funil está convertendo e quanto ele realmente vale."

```
Nome do relatório: Conversão mensal do funil
Recorrência:       mensal
Período:           mês anterior do calendário
Comparação:        mês anterior
Agrupamento:       fase da negociação

Métricas:
  Negociações novas  =  número de negociações criadas no período   [HubSpot]
  Negociações ganhas =  número de negociações ganhas no período    [HubSpot]
  Taxa de ganho      =  negociações ganhas / resolvidas            [HubSpot]
  Funil ponderado    =  soma de (valor da negociação x probabilidade da fase) [HubSpot]
  Receita realizada  =  faturas pagas no período                   [QuickBooks]

Fontes:            HubSpot, QuickBooks
Notas:             A receita realizada vem de propósito da contabilidade, não do CRM.
                   Valores de negociações no CRM são previsões; faturas são fatos.
```

---

## Regras que mantêm as especificações honestas

**Toda métrica cita sua fonte.** Uma métrica sem fonte é uma que ninguém consegue reproduzir no mês seguinte.

**Fórmulas são escritas, não subentendidas.** "Percentual de mão de obra" não significa nada sozinho. "Despesa de folha dividida pela receita líquida" pode ser conferido.

**A ambiguidade é registrada em Notas, não resolvida em silêncio.** Quando o dono esclarecer algo, anote o que ele disse. Seis meses depois, essa nota é o único registro de por que o número é calculado assim.

**Um relatório, um propósito.** Se um dono descreve oito métricas sem relação, provavelmente são dois relatórios. Sugira a divisão em vez de montar um pacote ilegível.
