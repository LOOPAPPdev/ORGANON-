# Armadilhas

Os erros que deixam faltar um campeão de vendas ou enterram dinheiro em um palete. Erros de estoque são lentos e caros: aparecem como uma venda perdida ou como uma prateleira em que ninguém toca por dois anos.

---

## Armadilha: contar uma ruptura como demanda zero

**Por que importa:** é o erro mais danoso da habilidade inteira e ele se reforça sozinho. O item acabou porque vende. Os dias de venda zero puxam a velocidade para baixo. O próximo pedido é menor. Acaba mais cedo. Repete.

### Errado

```
Filtro Merv 11: 12 unidades vendidas em 28 dias = 0.43/dia. Saída lenta, sem reposição.
```
(a prateleira ficou vazia em 20 desses 28 dias)

### Certo

```
Filtro Merv 11: 12 unidades nos 8 dias em que de fato havia estoque = 1.5/dia.
Sem estoque em 20 dos últimos 28 dias — isso é demanda reprimida, não venda lenta.
Planejando com 1.5/dia.
```

---

## Armadilha: pedir com base em um pico de uma semana

**Por que importa:** um único pedido em massa faz um item comum parecer um fenômeno por exatamente sete dias. Sessenta dias de cobertura dimensionados por esse número são um palete que o dono pagou e vai olhar por um ano.

### Errado

Velocidade de 7 dias 5.8/dia contra 0.4/dia em 28 dias. Dimensionar 60 dias a 5.8/dia.

### Certo

```
A taxa de 7 dias é 14x a de 28 dias. Olhando os pedidos: uma venda de 40 unidades
no dia 9. Isso é um trabalho, não uma tendência. Dimensiono pela taxa de 28 dias e anoto
o caso para se esse cliente voltar.
```

---

## Armadilha: recomendar reposição de um item de velocidade zero

**Por que importa:** zero vendas em 28 dias significa parar de comprar. Um ponto de reposição definido anos atrás no ERP dirá o contrário sem hesitar, e segui-lo transforma capital de giro em enfeite de prateleira.

### Errado

O ponto de reposição do NetSuite diz 24, há 6 em mãos, então peça 18.

### Certo

```
Zero unidades vendidas em 28 dias. O ponto de reposição salvo diz 24 — está desatualizado.
Não é reposição. Seis unidades, USD 340 parados. Vale liquidar.
```

---

## Armadilha: esquecer o que já está pedido

**Por que importa:** dois pedidos do mesmo item com três semanas de diferença são a clássica compra em dobro, e ela costuma acontecer logo depois de um susto de ruptura, quando o dono está prestando atenção.

### Errado

38 em mãos, alvo 258, pedir 240.

### Certo

```
38 em mãos, 160 já a caminho do pedido de 2 de mar, alvo de 258 no total.
Sobram 60 — 2 caixas de 40, então 80 unidades. Se esse número a caminho estiver
errado, me diga, porque muda isto.
```

---

## Armadilha: uma contagem de estoque sem data

**Por que importa:** tudo adiante é estoque dividido por velocidade. Uma contagem de duas semanas em um item de saída rápida produz uma data de ruptura que já passou.

### Errado

Aceitar a contagem enviada pelo valor de face e projetar a partir de hoje.

### Certo

Pergunte quando foi contado. Se a contagem é do dia 1 e hoje é dia 15, ou desconte duas semanas de vendas ou peça uma contagem nova dos itens de saída rápida, e diga qual dos dois fez.

---

## Armadilha: sazonalidade inventada a partir de histórico parcial

**Por que importa:** um multiplicador calculado com nove meses tem a mesma cara de um calculado com três anos. Ele é usado para comprar estoque de verdade, e ninguém consegue dizer depois de que tipo era.

### Errado

```
Fator de junho: 1.6x (calculado)
```
(a partir de 120 dias de dados que não incluem um junho)

### Certo

```
120 dias de histórico — sem nenhum junho, então não consigo calcular uma temporada.
Você sabe isto melhor do que os dados. Mais ou menos quanto junho é mais forte?
```

---

## Armadilha: velocidade no nível do produto em vez da variante

**Por que importa:** um produto que vende bem em um tamanho e nunca em outro parece saudável no agregado. O tamanho bom falta enquanto o ruim se acumula, e o número por produto não mostra nenhum dos dois.

### Errado

Filtro, 20x25: 4.1/dia, 38 em mãos, saudável.

### Certo

Separe por variante. O de 1 polegada acaba em quatro dias; o de 4 polegadas tem nove meses de cobertura. Dois problemas diferentes, uma linha de produto.

---

## Armadilha: relatar unidades sem valores em dinheiro

**Por que importa:** donos decidem sobre dinheiro. "Peça 240 filtros" não é uma decisão que ele consiga tomar; "USD 888" é.

### Errado

Uma lista de compras com quantidades e sem coluna de custo.

### Certo

Toda linha com custo, todo fornecedor com subtotal, e o total declarado antes da pergunta de aprovação.

---

## Armadilha: aceitar em silêncio uma substituição do fornecedor

**Por que importa:** um número de peça diferente vai para o equipamento de um cliente. Essa decisão é do dono e às vezes é uma questão de garantia, nunca um detalhe de entrega.

### Errado

O fornecedor troca por um capacitor compatível, o pedido é atualizado, nada é dito.

### Certo

Relate a substituição, os dois números de peça e o efeito na cobertura se o dono a rejeitar. Depois deixe-o decidir.
