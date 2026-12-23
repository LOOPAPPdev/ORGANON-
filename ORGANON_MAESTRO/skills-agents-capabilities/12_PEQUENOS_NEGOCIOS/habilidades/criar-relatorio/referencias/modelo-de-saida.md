# Modelo de saída

Dois artefatos em toda execução: um resumo na conversa e depois uma planilha XLSX. O resumo é o produto. A planilha é o apêndice.

---

## O resumo na conversa

```
## <Nome do relatório> — <período>

<Uma frase: a coisa mais importante que este relatório diz.>

**<Métrica 1>** — <valor>, <variação contra a comparação>
**<Métrica 2>** — <valor>, <variação contra a comparação>
**<Métrica 3>** — <valor>, <variação contra a comparação>

### O que se destaca

- <Achado, citando o registro ou grupo específico e o número>
- <Achado>
- <Achado>

### Vale olhar

- <O que precisa de uma decisão, com o próximo passo sugerido>

<Planilha anexada. Abas: resumo, uma por grupo de métricas, dados brutos.>
```

No máximo três achados. Um resumo com nove itens é uma tabela com passos a mais.

---

## Exemplo resolvido

```
## Pacote operacional de segunda — semana de 20 de jul

Portland é o único local abaixo do ano passado, e é o motivo de as vendas totais estarem estáveis.

**Vendas** — USD 43,200, alta de 2% contra a mesma semana do ano passado
**Contas a receber acima de 30 dias** — USD 18,400 em 6 faturas
**Mão de obra** — 31% da receita, contra 28%

### O que se destaca

- Portland fez USD 6,100, queda de 22% em um ano. Todos os outros locais subiram.
- A mão de obra passou de 30% pela primeira vez em nove semanas, puxada por horas extras em Salem.
- A Acme Corp deve USD 4,200 e está 47 dias atrasada, sem pagamento desde 12 de mai.

### Vale olhar

- A queda de Portland já dura quatro semanas, não é um soluço de uma semana. Vale olhar
  a equipe ou a concorrência local antes que isso vire a história do trimestre.

Planilha anexada. Abas: resumo, vendas por local, contas a receber por idade, detalhe da mão de obra, dados brutos.
```

Repare no que o resumo faz: cita o local, dá o número, diz a duração da tendência e propõe um próximo passo. "As vendas foram mistas" não teria dito nada.

---

## A planilha XLSX

A ordem das abas importa: donos abrem a primeira aba e muitas vezes param ali.

1. **Resumo** — as mesmas métricas do resumo na conversa, em uma tabela limpa com comparações
2. **Uma aba por grupo de métricas** — vendas por local, contas a receber por idade, detalhe da mão de obra
3. **Dados brutos** — tudo que foi puxado, sem modificação, para que o dono ou o contador confira as contas

Regras de formatação que tornam uma planilha usável:

- Linha de cabeçalho em negrito e congelada
- Moeda formatada como moeda, percentuais como percentuais, não números decimais crus
- Variações em coluna própria, não espremidas na célula do valor
- Números negativos entre parênteses ou em vermelho, com consistência
- Uma linha de rodapé em cada aba citando a fonte e o horário da busca

Monte a planilha com um script em vez de preencher células à mão. É mais rápido e roda idêntico no mês seguinte.

---

## Quando faltam dados

Nunca omita uma métrica em silêncio. Uma linha ausente parece um problema de dados que o dono vai caçar.

```
**Mão de obra** — n/d (contas de folha do QuickBooks indisponíveis nesta execução)
```

Depois repita toda fonte indisponível uma vez, no fim:

```
Indisponível nesta execução: contas de folha do QuickBooks, Square (autorização expirada).
Todo o resto foi puxado sem problemas.
```

---

## Períodos parciais

Um valor do mês até a data comparado com um mês anterior completo sempre parece um desabamento. Compare iguais com iguais, ou rotule:

```
**Vendas** — USD 21,400 no mês até 27 de jul (mês anterior, mesmo dia: USD 19,800, alta de 8%)
```

Nunca mostre um período parcial contra um completo sem dizer isso. Esse único erro já deixou donos em pânico por um número que estava bem.
