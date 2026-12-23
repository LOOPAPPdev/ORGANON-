# Armadilhas

Modos de falha que produzem um relatório que parece certo e está errado em silêncio. Esses são os perigosos: donos encaminham estes relatórios a bancos, conselhos e contadores.

---

## Armadilha: período parcial comparado com um completo

**Por que importa:** em 27 de julho, as vendas do mês até a data contra o mês anterior completo parecem um desabamento de 20%. Não são. Donos já tomaram decisões de equipe por causa deste erro.

### Errado

```
Vendas — USD 21,400, queda de 19% contra junho
```

Junho foi um mês completo. Julho está três dias mais curto. A comparação não tem sentido, e o dono a lê como uma crise.

### Certo

```
Vendas — USD 21,400 no mês até 27 de jul
         (junho até o dia 27: USD 19,800, alta de 8%)
```

Os mesmos dados, comparação honesta, conclusão oposta.

---

## Armadilha: a mesma venda contada duas vezes

**Por que importa:** um pedido do Shopify liquidado pelo Stripe e registrado no QuickBooks existe em três sistemas. Somar entre fontes conectadas infla a receita, às vezes pelo dobro.

### Errado

```
Puxar receita de QuickBooks + Shopify + Stripe e somar os três.
O relatório mostra USD 129,000. A receita real foi USD 43,000.
```

### Certo

```
Escolha um sistema como fonte da receita. Diga qual:

Receita — USD 43,000 (fonte: QuickBooks; Shopify e Stripe usados
          só para detalhe de atendimento e tarifas)
```

Regra prática: a contabilidade é a fonte da receita quando está conectada. Processadores fornecem tarifas e datas. Lojas fornecem as divisões por produto.

---

## Armadilha: um grupo some em vez de mostrar zero

**Por que importa:** se Portland não vendeu nada nesta semana e a linha some, o dono supõe que os dados estão quebrados e vai procurar. Um zero é informação; uma linha ausente é ruído.

### Errado

```
Vendas por local:
  Salem      USD 18,200
  Eugene     USD 19,000
```

Portland existia na semana passada. Para onde foi?

### Certo

```
Vendas por local:
  Salem      USD 18,200
  Eugene     USD 19,000
  Portland   USD 0        (nenhuma venda registrada neste período)
```

---

## Armadilha: linhas agrupadas não batem com o total

**Por que importa:** um dono que soma suas colunas e obtém outro número deixa de confiar em todo relatório que você produzir depois.

### Errado

Publicar o total e a divisão sem conferir se concordam.

### Certo

Confira a soma antes de entregar. Se realmente não baterem, diga por quê:

```
Vendas por local somam USD 41,900. Vendas totais são USD 43,200.
A diferença de USD 1,300 são faturas não alocadas, sem local definido.
```

Citar a diferença gera mais confiança do que escondê-la.

---

## Armadilha: entrevistar de novo sobre um relatório salvo

**Por que importa:** toda a promessa desta habilidade é "descreva uma vez". Fazer as mesmas cinco perguntas todo mês quebra essa promessa, e o dono para de usá-la.

### Errado

```
Dono: "Rode o relatório de segunda."
Claude: "Claro! Que métricas você quer, e que período deve cobrir?"
```

### Certo

```
Dono: "Rode o relatório de segunda."
Claude: [lê relatorios-salvos.md, acha, roda]
        "Pacote operacional de segunda — semana de 20 de jul..."
```

Leia sempre `relatorios-salvos.md` primeiro.

---

## Armadilha: um número plausível no lugar de um ausente

**Por que importa:** é a falha mais grave desta habilidade. Um relatório é um documento com que os donos agem e que encaminham. Um valor inventado que parece razoável pode passar por várias mãos antes que alguém perceba.

### Errado

```
Mão de obra — aproximadamente 30% da receita
```

De onde veio isso? De lugar nenhum. As contas de folha não retornaram.

### Certo

```
Mão de obra — n/d (contas de folha do QuickBooks indisponíveis nesta execução)
```

Nunca estime, nunca arredonde em direção a um palpite, nunca repita em silêncio o valor do período anterior.

---

## Armadilha: começar pela tabela

**Por que importa:** donos pedem um relatório porque querem uma decisão. Uma parede de números devolve a análise a eles, que é o trabalho que tentavam delegar.

### Errado

Abrir com uma tabela de 40 linhas e um resumo embaixo.

### Certo

Abrir com a única frase que importa, três métricas principais, três achados. Todo o resto vai na planilha.
