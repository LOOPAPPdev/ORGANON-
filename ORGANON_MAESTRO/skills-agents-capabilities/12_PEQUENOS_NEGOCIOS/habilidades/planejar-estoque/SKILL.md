---
name: planejar-estoque
description: >
  Calcula o que repor e quando, a partir do que realmente vende: puxa o histórico de
  vendas e o estoque atual do Shopify, Square, NetSuite ou de um CSV enviado, calcula a
  velocidade de venda de 7 e 28 dias por item, projeta uma data conservadora de falta para
  cada um, dimensiona uma reposição para 60 dias e redige os pedidos de compra e os
  e-mails aos fornecedores. Aponta também o dinheiro parado: excesso, estoque morto e
  itens sem venda, relatados como itens lentos a liquidar e não como algo a comprar mais.
  A sazonalidade é aplicada quando o histórico a sustenta e declarada quando não sustenta.
  Nada é pedido e nenhum fornecedor recebe e-mail sem aprovação. Use sempre que surgir
  estoque: "o que preciso repor", "vai faltar alguma coisa?", "o que devo pedir este mês",
  "vivemos ficando sem filtros", "quanto dinheiro está parado no depósito", "o que não
  está saindo" ou "redija um pedido de compra para meu fornecedor".
---

# Planejador de estoque

Compre o que vende, antes que acabe, e pare de comprar o que não vende.

Estoque é dinheiro que o dono já gastou. Duas coisas dão errado: ficar sem o item que os clientes vieram buscar e ficar sentado em um palete de algo que ninguém quer. As duas aparecem no histórico de vendas bem antes de virarem problema, e é isso que esta habilidade procura.

## Etapa 1 — Obter vendas e estoque

**Preferido:** Shopify para vendas e níveis de estoque. Square e NetSuite funcionam do mesmo jeito.

**Alternativa, com suporte completo:** um CSV do histórico de vendas mais uma contagem do estoque em mãos. Dois arquivos, ou um com os dois. Este caminho funciona sem nenhum conector e dá a mesma saída. Muitos negócios contam em uma prancheta, e isso é uma entrada legítima.

Você precisa, por item: SKU, nome, unidades vendidas por data, estoque atual em mãos, custo unitário, preço unitário, fornecedor e prazo de entrega, se conhecido. Um prazo de entrega ausente é perguntado uma vez e lembrado; veja `referencias/fontes-de-dados.md`.

**Diga de quando é a contagem.** Um número de estoque de duas semanas atrás produz uma data de ruptura duas semanas errada.

## Etapa 2 — Calcular a velocidade, nas duas janelas

Para cada item, calcule:

- **Velocidade de 7 dias** — unidades por dia na última semana. Capta o que está acontecendo agora.
- **Velocidade de 28 dias** — unidades por dia em quatro semanas. A linha de base estável.

As duas importam, e a discordância entre elas é informação. Um item que vende três vezes a taxa de 28 dias nesta semana ou está em alta ou teve um pedido em massa, e cada caso pede uma resposta diferente. `referencias/velocidade-e-reposicao.md` explica como distingui-los.

Exclua da linha de base as distorções pontuais que conseguir identificar: um pedido único de atacado, um lote devolvido, um período de ruptura em que o item não podia vender. **Um período de zero vendas porque não havia estoque não é demanda zero**, e tratá-lo assim é como um item passa a ser pedido de menos para sempre.

## Etapa 3 — Projetar datas de ruptura, com cautela

A data de ruptura é o estoque em mãos dividido pela velocidade diária em que você menos confia: a maior das duas janelas. Adiantar-se sai barato; atrasar-se perde a venda.

Depois compare com o prazo de entrega. O número que importa não é quando acaba, é se ainda dá tempo de pedir:

- **Passou do ponto sem volta** — o prazo de entrega supera os dias de cobertura. Já vai faltar. Diga isso com clareza.
- **Pedir agora** — a cobertura está dentro do prazo de entrega mais uma margem de segurança.
- **Pedir em breve** — confortável, mas no próximo ciclo.
- **Tudo bem** — nenhuma ação.

**Nunca declare uma data de ruptura para um item sem velocidade confiável.** Itens novos com duas semanas de histórico e itens cujas vendas foram interrompidas são sinalizados como "histórico insuficiente", pelo nome.

## Etapa 4 — Dimensionar a reposição

O alvo padrão é **60 dias de cobertura mais o prazo de entrega**, dimensionado pela **taxa de 28 dias**, não pela mais rápida das duas. O estoque precisa durar do dia em que chega até a chegada do próximo pedido, então deixar o prazo de entrega de fora faz faltar o item por exatamente esse número de dias a cada ciclo. Depois ajuste ao tamanho da embalagem, à quantidade mínima de pedido e ao que já está pedido.

As duas taxas têm papéis diferentes e as duas são citadas na linha: a maior diz quando acaba, a de 28 dias diz quanto comprar. Dimensionar um pedido de 60 dias por um pico de uma semana é como o dinheiro vai parar em um palete.

Nunca dimensione uma reposição sem subtrair o estoque a caminho. Pedir em dobro um item lento é como um negócio acaba com três anos dele.

Arredonde para o tamanho de embalagem do fornecedor e diga para que lado arredondou. Mostre o custo em dinheiro de toda recomendação: o dono está decidindo sobre dinheiro, não sobre unidades.

## Etapa 5 — Tratar os itens que não saem

Itens de velocidade zero e muito lentos são uma lista separada com um propósito separado. **Nunca são candidatos a reposição.**

- **Velocidade zero** — nenhuma unidade em 28 dias. Relate como item de saída lenta com o dinheiro preso nele. **Nunca calcule dias de cobertura para estes**: nada está vendendo, então nada está acabando, e o número é um erro ou um absurdo. A única exceção é um item dentro de uma temporada que o dono citou, que vai para uma lista de atenção com data em vez da lista de liquidação.
- **Excesso de estoque** — mais de 120 dias de cobertura. Relate as unidades em excesso e o valor.
- **Estoque parado** — sem movimento em 90 dias. Sugira liquidar, montar um conjunto ou dar desconto.

Some o dinheiro parado nesses itens. Esse número costuma ser o mais surpreendente do relatório inteiro e muitas vezes o mais útil.

## Etapa 6 — Aplicar sazonalidade só onde o histórico sustenta

Com pelo menos um ano de histórico, compare o próximo período com o mesmo período do ano passado e ajuste.

**Com menos de um ano, diga isso e não ajuste.** Um multiplicador sazonal inventado com nove meses de dados é um palpite de terno. Pergunte ao dono: ele conhece a própria temporada melhor do que um histórico curto. `referencias/sazonalidade.md` cobre os dois caminhos.

## Etapa 7 — Apresentar a lista de compras

Comece pelo valor total em dinheiro e pela contagem de itens prestes a faltar. Depois: pedir agora, pedir em breve, itens de saída lenta e tudo que tem histórico de menos para julgar.

Toda linha traz os números por trás dela: velocidade, dias de cobertura, prazo de entrega, quantidade, custo. Um dono que vê o raciocínio aprova em um minuto; um que não vê refaz tudo à mão.

Apresente a lista de compras como artefato HTML no estilo da casa (`../../compartilhado/estilo-do-artefato.md`): uma tabela de rupturas ordenada pela data de ruptura, com números em mono tabular-nums, etiquetas de situação de urgência (pedir agora / pedir em breve / tudo bem / passou do ponto sem volta), um painel de reposição com quantidades e totais em dinheiro, e uma seção de itens de saída lenta com o dinheiro preso neles. O resumo na conversa permanece: o artefato é a imagem completa, não a única.

## Etapa 8 — Redigir pedidos de compra e e-mails a fornecedores, com aprovação

Pedidos de compra comprometem dinheiro e e-mails a fornecedores saem com o nome do dono, então os dois esperam um sim explícito.

Declare o fornecedor, os itens e o total antes de perguntar. Redija o e-mail ao fornecedor na voz do dono conforme [o perfil de voz compartilhado](../../compartilhado/perfil-de-voz.md). **Se ainda não houver perfil, siga a instrução "Quando não há amostra" daquele arquivo**: peça três e-mails que ele já enviou a um fornecedor. Se ele preferir não enviar, escreva o e-mail simples e neutro e diga que não está na voz dele. Nunca invente uma personalidade para a relação de alguém com um fornecedor.

Com o Google Calendar conectado, ofereça um bloco recorrente para a decisão de reposição; isto funciona muito melhor como ritmo do que como apagar incêndio. Guarde aqui o documento do pedido de compra aprovado: ele pertence a esta habilidade. Com o QuickBooks ou o NetSuite conectado, passe a `processar-contas-a-pagar` o memorando codificado de cada um (fornecedor, número do pedido de compra, total, data prevista e a conta, a classe e o trabalho), para que a conta passe pela conferência de três vias contra um registro real quando chegar. `processar-contas-a-pagar` lê pedidos de compra; não os cria.

## Oferta de encerramento

Encerre com uma linha sobre o que foi decidido: a compra total e os itens prestes a acabar. Depois ofereça o próximo passo mais relevante com a frase-gatilho exata: "reposição" (`/repor-estoque`), quando o dono quiser os pedidos de compra redigidos e enviados de ponta a ponta. Até mais dois da tabela do roteador, como "previsão de caixa" (`prever-fluxo-de-caixa`) ou "pague as contas" (`/pagar-contas`). No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## O que não fazer

- **Não invente uma velocidade, um prazo de entrega ou uma data de ruptura.** Histórico insuficiente é relatado por SKU, não disfarçado.
- **Não trate um período sem estoque como demanda zero.** É demanda reprimida e distorce tudo adiante.
- **Não recomende repor um item de velocidade zero.** Sem vendas significa parar de comprar, não comprar mais.
- **Não dimensione uma reposição sem subtrair o que já está a caminho.**
- **Não aplique sazonalidade sem um ano de histórico.** Pergunte ao dono.
- **Não envie um pedido de compra ou um e-mail a fornecedor sem aprovação.** Os dois gastam dinheiro ou gastam boa vontade.
- **Não relate unidades sem valores em dinheiro.** O dono pensa em dinheiro.

## Arquivos de referência

- `referencias/fontes-de-dados.md` — Shopify, Square, NetSuite e o caminho em CSV, com os campos exigidos
- `referencias/velocidade-e-reposicao.md` — a conta de 7/28 dias, o tratamento de distorções e o dimensionamento da reposição
- `referencias/sazonalidade.md` — quando ajustar, quando perguntar e como dizer qual dos dois você fez
- `referencias/redigir-pedido-de-compra.md` — estrutura do pedido de compra e redação do e-mail ao fornecedor
- `referencias/armadilhas.md` — os erros que deixam faltar um campeão de vendas ou enterram dinheiro em um palete

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
