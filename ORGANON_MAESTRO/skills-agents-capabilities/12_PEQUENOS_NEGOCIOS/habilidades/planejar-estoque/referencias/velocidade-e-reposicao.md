# Velocidade e dimensionamento da reposição

A conta e o julgamento em volta da conta.

---

## As duas janelas

**Velocidade de 7 dias** = unidades vendidas nos últimos 7 dias ÷ 7
**Velocidade de 28 dias** = unidades vendidas nos últimos 28 dias ÷ 28

As duas, sempre, para todo item. A ideia não é escolher uma: é que a diferença entre elas diz algo.

| Padrão | Leitura | Ação |
|---|---|---|
| 7 dias ≈ 28 dias | Estável | Planeje com a taxa de 28 dias. Fácil |
| 7 dias muito maior | Em alta, ou um pedido em massa | Confira o detalhe dos pedidos antes de acreditar |
| 7 dias muito menor | Esfriando, ou ruptura no meio da semana | Confira se houve estoque disponível a semana toda |
| 7 dias zero, 28 dias positivo | Parou de vender ou faltou | Confira o histórico de estoque antes de declará-lo morto |

**Quando as duas discordam em mais de 50%, olhe os pedidos de origem antes de recomendar qualquer coisa.** Um pedido de atacado de 40 unidades faz um item lento parecer campeão de vendas por exatamente uma semana, e pedir com base nesse pico é como se compra um palete.

---

## Com que velocidade planejar

Dois números diferentes, que não podem ser confundidos:

- **`stockout_velocity`** = a **maior** entre as taxas de 7 e de 28 dias. Usada para dias de cobertura e para a data de ruptura.
- **`sizing_velocity`** = a taxa de **28 dias**. Usada para a quantidade de reposição.

Essa assimetria é proposital:

- Datas de ruptura devem ser pessimistas. Adiantar-se custa um pouco de custo de estoque. Atrasar-se custa a venda e às vezes o cliente.
- Quantidades de reposição devem ser sóbrias. Dimensionar 60 dias de estoque por um pico de uma semana é como o dinheiro é enterrado.

Diga que taxa entrou em cada número. Um dono que vê "acaba na taxa de 5.8, pedido na taxa de 4.1" pode passar por cima de qualquer uma em segundos. Nunca use um só termo, "velocidade de planejamento", para as duas, porque os dois números são diferentes exatamente nos itens que mais importam.

---

## Distorções a retirar

**Períodos de ruptura.** Dias com estoque zero não são dias de demanda zero. Exclua-os do denominador: velocidade é unidades vendidas ÷ dias em que o item de fato estava disponível. Não fazer isso leva a pedir sempre de menos exatamente os itens que vivem acabando.

**Pedidos em massa ou de atacado.** Um único pedido bem fora do tamanho normal distorce a janela em que cai. Identifique-o, relate-o e ofereça os dois números, com e sem.

**Devoluções.** Desconte-as do período em que foram vendidas, não do período em que voltaram.

**Promoções.** Um período com desconto não é linha de base. Se houver dados de promoção, marque esses períodos. Se não houver e o dono mencionar uma liquidação, pergunte.

**Itens novos.** Um item com menos de 28 dias de histórico não tem velocidade de 28 dias confiável. Diga "histórico insuficiente" por SKU em vez de projetar uma semana para o ano.

---

## Dias de cobertura e a decisão de pedir

```
days_of_cover = (stock_on_hand + units_on_order) ÷ stockout_velocity
```

O estoque a caminho conta. Um item com 4 dias na prateleira e um palete chegando na quinta-feira não está prestes a faltar, e sinalizá-lo como urgente ensina o dono a ignorar a lista de urgentes.

**Velocidade zero não tem dias de cobertura.** Dividir por zero produz um erro ou um número absurdo, e nos dois casos o item não pertence a esta escada: nada está vendendo, então nada está acabando. Pule o cálculo de cobertura por completo e mande-o direto para a lista de saída lenta com o dinheiro preso nele. A única exceção é uma temporada que o dono citou; veja abaixo.

Compare com o prazo de entrega mais uma margem de segurança. A margem padrão é de 7 dias ou metade do prazo de entrega, a que for maior: prazos longos precisam de proporcionalmente mais folga. **Limite a margem a 30 dias.**

```
buffer = min(30, max(7, lead_time_days ÷ 2))
```

O teto importa em importações lentas. Um prazo de entrega de 120 dias produziria sem ele uma margem de 60 dias, o que em silêncio transforma um pedido de 60 dias em um de 150 e enterra um quarto do dinheiro do ano em um contêiner. Além de 30 dias, a resposta certa é pedir com mais frequência, não pedir mais.

| Condição | Situação | Redação |
|---|---|---|
| cobertura < prazo de entrega | Tarde demais | "Vai faltar antes que um pedido consiga chegar. Pedir agora encurta a falta, não a elimina" |
| cobertura < prazo de entrega + margem | Pedir agora | "X dias de cobertura, prazo de entrega de Y dias. É nesta semana" |
| cobertura < 45 dias | Pedir em breve | "Tudo bem por enquanto, ponha no próximo ciclo" |
| cobertura de 45–120 dias | Tudo bem | Nenhuma ação |
| cobertura > 120 dias | Excesso de estoque | Não é reposição. Veja a lista de saída lenta |

### A única exceção para velocidade zero

Um aquecedor de piscina não vende nada em fevereiro e isso não é estoque parado, é fevereiro. Quando o dono citou uma temporada para um item ou uma categoria, um item de velocidade zero dentro dessa temporada não vai para a lista de saída lenta como algo a liquidar.

Vai para uma **lista de atenção com data**: o item, a data em que o dono diz que a temporada começa e a data em que a decisão precisa ser tomada, que é o início da temporada menos o prazo de entrega.

```
Aquecedor de piscina, 400k BTU   SKU PHT-400
  Velocidade     0/dia (28d) — Ray diz que a temporada começa por volta de 15 de maio
  Em mãos        4 unidades
  Decidir até    10 de abril — prazo de entrega de 35 dias antes do início da temporada
  Situação       ATENÇÃO, não é item de saída lenta
```

Duas regras mantêm isto honesto. **O dono cita a temporada; ela nunca é deduzida** de um mês parado nem do que o nome do item sugere. E **o registro de atenção traz uma data**, porque um "sazonal, ver depois" sem data é como um negócio perde inteira a primeira semana de calor. Quando a data limite de decisão chegar ainda sem histórico de vendas, pergunte; não dimensione um pedido por uma temporada que não começou.

---

## Quantidade de reposição

Dimensionada pela taxa de 28 dias, nunca pela aquecida.

```
target    = (60 + lead_time_days) × sizing_velocity
order_qty = target − stock_on_hand − units_on_order
```

O alvo cobre 60 dias de venda **mais** o prazo de entrega, porque o estoque precisa durar do dia em que chega até a chegada do próximo pedido. Dimensionar 60 dias fixos significa ficar em falta pela duração do prazo de entrega em todo ciclo.

Depois ajuste:

- Arredonde **para cima** até o tamanho da embalagem, a menos que isso passe de 90 dias de cobertura na velocidade de dimensionamento; nesse caso, arredonde para baixo e diga isso
- Respeite a quantidade mínima de pedido; veja abaixo
- Nunca devolva uma quantidade negativa. Abaixo de zero significa que já há o bastante; esse item vai para a lista sem ação
- **Sempre subtraia as unidades pedidas.** Quando a quantidade a caminho for desconhecida, diga que o número supõe que nada está a caminho

### Quantidade mínima de pedido

**Um mínimo é quase sempre um piso para o pedido inteiro ao fornecedor, não para cada linha.** Fornecedores definem um valor ou uma quantidade mínima por remessa. Confira o total contra ele primeiro: três itens que ficam abaixo sozinhos podem alcançá-lo juntos, e inflar uma linha para atingir o mínimo da remessa pede estoque de que ninguém precisa.

Quando o pedido ainda fica abaixo e o fornecedor não envia, o dono tem uma decisão real, então dê a ele os números reais em vez de encher o pedido em silêncio:

```
O mínimo da Ferguson é USD 1,000. O pedido como dimensionado dá USD 888.
Alcançar o mínimo significa mais uma caixa — 40 filtros, USD 148, cerca de 10
dias a mais de estoque na taxa de 4.1/dia.
Pedir a caixa extra, segurar o pedido até o próximo item vencer ou
dividir entre dois fornecedores?
```

Unidades em excesso, dinheiro em excesso e dias em excesso: os três, sempre. Depois o dono decide. **Nunca arredonde um pedido em silêncio até o mínimo de um fornecedor.**

---

## Toda linha mostra a conta

```
Filtro Merv 11, 20x25x1        SKU FLT-2025
  Velocidade       4.1/dia (28d), 5.8/dia (7d) — aquecida
  Em mãos          38 unidades, nenhuma a caminho
  Acaba em         6.6 dias de cobertura na taxa de 5.8 (38 ÷ 5.8)
  Prazo de entrega 3 dias (Ferguson) + margem de 7 dias
  Situação         PEDIR AGORA
  Dimensionado a   4.1/dia, a taxa de 28 dias — o pico de 7 dias tem uma semana
  Alvo             258 unidades — 63 dias (60 + 3 de prazo) × 4.1
  Pedido           240 unidades (258 − 38 em mãos = 220, arredondado para 6 caixas de 40)
  Custo            USD 888 a USD 3.70/unidade
```

Duas taxas diferentes em um bloco, cada uma identificada. O item acaba na taxa rápida porque atrasar-se perde a venda; é pedido na taxa lenta porque um pico de uma semana não é motivo para comprar um palete. Um dono que acha que o pico é real diz isso, e o pedido é redimensionado em um passo.

A conferência do arredondamento: 38 em mãos mais 240 pedidas são 278 unidades, cerca de 68 dias a 4.1/dia. Abaixo do teto de 90 dias, então arredondar para a caixa cheia está bem. Se passasse de 90 dias, o pedido cairia para 5 caixas e a linha diria por quê.

O dono aprova isto em dez segundos porque o raciocínio está visível. Um "peça 240" seco é refeito à mão toda vez.
