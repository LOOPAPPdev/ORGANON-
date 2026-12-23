# Sazonalidade

Quando ajustar à temporada, quando perguntar em vez disso e como dizer qual dos dois você fez.

---

## O limite

**Ajuste só com pelo menos 400 dias de histórico.** Isso dá um ano completo mais sobreposição suficiente para comparar as mesmas semanas de um ano para o outro.

Com menos do que isso, não calcule um multiplicador. Pergunte ao dono.

O motivo é simples: um fator sazonal derivado de nove meses de dados é aritmética feita sobre uma suposição. Ele sai com cara de número real, "1.6x para junho", e será usado para comprar estoque de verdade. O dono já conhece a própria temporada melhor do que esse número, e perguntar custa uma linha.

---

## Com um ano ou mais

Compare a próxima janela de planejamento com a mesma janela do calendário do ano passado, por item ou por categoria.

```
seasonal_factor = units_sold(mesma janela, ano passado) ÷ units_sold(28d anteriores, ano passado)
```

Aplique o fator à velocidade de dimensionamento (a taxa de 28 dias) e à velocidade de ruptura ao projetar para dentro da temporada. Ponha um teto: tudo acima de 3x ou abaixo de 0.3x é mostrado ao dono em vez de aplicado em silêncio, porque fatores tão extremos em geral significam uma promoção, uma ruptura ou um evento único nos dados do ano passado, e não uma temporada real.

Prefira **fatores por categoria** para itens com pouco histórico individual. Os números de um único SKU de um ano atrás são ruidosos; os da categoria não.

**Verifique se houve ruptura na janela de comparação do ano passado.** Se o item estava sem estoque em junho passado, as unidades de junho passado subestimam a demanda, e o fator montado com elas vai pedir de menos neste junho. Diga isso em vez de aplicá-lo.

---

## Sem um ano

Diga o que tem e faça uma pergunta:

> Tenho 120 dias de histórico, então não consigo ver sua temporada nos dados. Você está entrando no verão: filtros e capacitores se comportam diferente nessa época? Me dê um múltiplo aproximado e eu dimensiono o pedido por ele. Se não, planejo com a taxa atual e ajustamos conforme ela se mover.

Depois use o que ele disser e **identifique na lista de compras de onde veio o número**:

> Dimensionado a 1.8x a velocidade atual conforme sua estimativa, não pelo histórico.

É essa identificação que permite ao dono recalibrar no próximo trimestre. Um número ajustado sem identificação é indistinguível de um calculado seis semanas depois.

---

## Quando o dono cita um fim para a temporada

Uma temporada tem duas datas, e a segunda é a que causa o dano. Dimensionar 60 dias de estoque pela taxa do pico, seis semanas antes de o pico acabar, compra um mês de estoque para um mês que não vai acontecer, e ele fica na prateleira até o ano que vem pelo custo antigo.

**Quando o dono citar uma data de fim, limite o pedido aos dias que restam da temporada.** Não limite em silêncio:

```
days_left       = season_end_date − expected_arrival_date
target_uncapped = (60 + lead_time_days) × sizing_velocity
target_capped   = days_left × sizing_velocity
```

Mostre os dois números e diga qual está sendo pedido:

> Ray diz que a temporada do ar-condicionado diminui no fim de agosto: 47 dias depois que este
> pedido chegar, não 60. A 7.0/dia com 20 em mãos, são 309 unidades, então 8 caixas:
> USD 1,184. O número sem limite seria de 11 caixas a USD 1,628; as três
> caixas a mais ficariam paradas até maio que vem.

O dono passa por cima disto quando quiser. Alguns itens valem ser carregados para o ano seguinte: um filtro se conserva bem e o preço só sobe. Outros não, e uma cauda lenta para dentro da baixa temporada é exatamente onde o dinheiro fica preso. **A decisão é dele, tomada com os dois números à frente.**

Carregar alguns dias de cauda além da data de fim está bem quando o dono pede: diga a frase, não acrescente em silêncio.

Quando a temporada acaba antes mesmo de o estoque chegar, não peça nada. Diga isso com clareza e ponha o item na lista de atenção para a próxima temporada, já com a data limite de decisão.

---

## Ajustes por eventos conhecidos

Sazonalidade não é só o calendário. Pergunte sobre estes e registre:

- Um grande trabalho, contrato ou evento chegando que vai consumir estoque
- Uma promoção ou liquidação planejada
- Um aumento de preço anunciado pelo fornecedor, que às vezes justifica comprar cedo
- Uma parada do fornecedor: muitos fecham por um período, e os prazos de entrega dobram em volta dele

São ajustes únicos, aplicados a itens específicos e sempre identificados como informados pelo dono, não calculados.

---

## Relatar o ajuste

Toda linha com ajuste sazonal mostra os dois números:

```
Compressor, 3 toneladas          SKU CMP-3T
  Velocidade atual   0.4/dia (28d)
  Sazonal            1.9x — junho rodou a 1.9x a taxa da primavera no ano passado
  Dimensionado a     0.76/dia
  Em mãos            11 unidades, 14 dias de cobertura na taxa sazonal
  Situação           PEDIR AGORA
```

Mostrar a taxa sem ajuste ao lado da ajustada é o que torna o ajuste revisável. Um dono que acha 1.9x alto demais pode dizer isso antes de o pedido de compra sair.

---

## Exemplo resolvido

A oficina de Ray, planejando para junho.

- Só 120 dias de histórico. Nenhum fator calculado.
- Perguntei diretamente a Ray. A resposta: "Filtros e capacitores enlouquecem na primeira semana de calor. Compressores talvez dobrem. O resto é igual."
- Apliquei 2.0x a filtros, capacitores e compressores pela estimativa de Ray. Todo o resto planejado na taxa atual de 28 dias.
- Lista de compras identificada: três categorias dimensionadas pela estimativa sazonal de Ray, o resto pela velocidade recente.
- Anotado para o ano que vem: com um ano completo de histórico até a próxima primavera, estes fatores podem ser calculados e conferidos com o palpite dele.
