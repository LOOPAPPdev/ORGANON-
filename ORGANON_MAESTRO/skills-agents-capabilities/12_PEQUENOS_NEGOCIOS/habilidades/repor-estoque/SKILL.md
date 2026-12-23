---
name: repor-estoque
description: >
  Transforma o que realmente vende em uma decisão de reposição e a leva até a
  contabilidade: calcula a velocidade de venda e datas conservadoras de falta por item,
  dimensiona a reposição, redige o pedido de compra e o e-mail ao fornecedor e depois
  prepara o lançamento correspondente, para que a conta bata com o pedido quando chegar.
  Aponta também o dinheiro parado, para que estoque morto seja liquidado e não comprado de
  novo. Roda no Shopify, Square ou em um CSV de vendas e estoque, e ganha profundidade com
  QuickBooks, Gmail ou M365, Calendar e NetSuite. Nenhum pedido é enviado e nenhum
  fornecedor recebe e-mail sem aprovação. Use quando o dono disser "o que preciso repor",
  "vai faltar alguma coisa?", "reponha o estoque", "vivemos ficando sem filtros", "redija
  um pedido de compra para meu fornecedor" ou "quanto dinheiro está parado no depósito".
---

# Repor estoque

Encadeie duas habilidades para que a reposição termine na contabilidade, e não em um e-mail esquecido: `planejar-estoque` decide o que comprar, `processar-contas-a-pagar` prepara quanto vai custar.

A lacuna que isto fecha é pequena e cara. A reposição é calculada, o pedido de compra é redigido, o e-mail é enviado, e depois nada fica registrado em lugar nenhum. Quando a conta chega seis semanas depois, ninguém sabe dizer se o preço ou a quantidade estavam certos.

## Etapa 1 — Definir o que comprar (planejar-estoque)

Acione `planejar-estoque`.

- **Entra:** histórico de vendas e estoque disponível do Shopify, do Square ou do NetSuite, ou um CSV enviado com os dois.
- **Sai:** velocidade de 7 e de 28 dias por item, datas conservadoras de falta, uma reposição de 60 dias dimensionada com custos em dinheiro e uma lista separada de itens parados.

`planejar-estoque` é dona de todo o cálculo: as duas janelas de velocidade, o tratamento de distorções, a comparação com o prazo de entrega, a regra de sazonalidade. Não refaça nada disso aqui.

Duas regras dela importam o bastante para serem citadas na cadeia:

- **Itens com velocidade zero nunca são candidatos à reposição.** Eles aparecem como itens parados, com o dinheiro preso neles. Sem vendas significa parar de comprar, não comprar mais.
- **Um período sem estoque não é demanda zero.** É demanda reprimida, e tratá-la como zero faz comprar o item a menos para sempre.

**Aprovação — a lista de compra.** Mostre o valor total e a quantidade de itens prestes a faltar antes de redigir qualquer coisa. O dono aprova a lista, corta ou muda quantidades. Toda linha traz velocidade, dias de cobertura, prazo de entrega, quantidade e custo, para que a decisão leve um minuto em vez de refazer a conta.

## Etapa 2 — Redigir o pedido de compra e o e-mail ao fornecedor (planejar-estoque)

Para as linhas aprovadas, `planejar-estoque` redige um pedido de compra por fornecedor e o e-mail que o acompanha, na voz do dono.

**Aprovação — os dois esperam um sim explícito, separado da Etapa 1.** Aprovar a lista de compra é concordar com o que pedir. Enviar o pedido é comprometer o dinheiro e usar a relação com o fornecedor. Diga o fornecedor, os itens e o total antes de perguntar.

Sem um conector de e-mail (Gmail ou Microsoft 365) conectado, o pedido e o e-mail são arquivos que o dono envia à mão. É um resultado completo.

## Etapa 3 — Deixar um registro para conferir a futura conta

Duas coisas diferentes acontecem aqui, e importa qual habilidade é dona de qual.

**`planejar-estoque` guarda o próprio pedido de compra.** O pedido aprovado é documento dela: fornecedor, itens, quantidades, preços, data prevista. Ele é salvo e entregue ao dono na Etapa 2, e é o registro do que foi pedido.

**`processar-contas-a-pagar` recebe o memorando classificado, não o pedido.** Passe a ela o fornecedor, o número do pedido, o total, a data prevista e a conta, a classe e o serviço a que o gasto pertence. `processar-contas-a-pagar` não cria pedidos de compra no sistema contábil; ela os lê quando uma conta chega, para fazer a conferência em três vias entre conta, pedido e comprovante de recebimento. O que ela precisa desta etapa é um registro classificado no lugar onde essa conferência vai procurar.

- **Entra:** fornecedor, número do pedido, total, data prevista e a classificação.
- **Sai:** um memorando classificado, arquivado no fornecedor, para que, quando a conta chegar em seis semanas, o preço e a quantidade possam ser conferidos com o que foi realmente aprovado.

**Aprovação — a classificação.** Esta é a aprovação da própria `processar-contas-a-pagar` e vale aqui. Nada é gravado no sistema contábil até o dono dizer sim, e nada entra como conta e nunca como pagamento. **Nenhum dinheiro se move neste comando**: pagar pelo que chega é `/pagar-contas`.

Se a classificação de um fornecedor novo for incerta, `processar-contas-a-pagar` pergunta em vez de adivinhar. Uma pergunta agora vale mais que um ano mal classificado.

Sem um conector contábil, o memorando classificado sai como arquivo de importação e resumo, junto do pedido. A conferência em três vias ainda acontece depois, à mão, com um registro que existe.

## Etapa 4 — Criar um ritmo

Ray Okonkwo toca a Okonkwo Mechanical com uma prateleira de peças que ele confere quando algo falta, o que é sempre tarde demais. Com o Google Calendar conectado, ofereça uma vez, depois de uma reposição que o dono achou útil, colocar um bloco recorrente no calendário para a decisão de reposição.

Isto funciona muito melhor como ritmo do que como emergência. Ofereça uma vez. Com um não ou com silêncio, deixe de lado.

## Caminho alternativo

Um CSV de vendas mais uma contagem de estoque é uma entrada plenamente aceita. Muitos negócios contam em uma prancheta, e esses dados são legítimos. Velocidade, datas de falta, tamanho da reposição, pedido de compra e e-mail ao fornecedor saem do mesmo jeito. O lançamento contábil vira um arquivo de importação.

## O que não fazer

- **Não envie um pedido de compra nem um e-mail a fornecedor sem aprovação.** Um gasta dinheiro, o outro gasta boa vontade.
- **Não trate a aprovação da lista de compra como aprovação de envio.** Duas aprovações, duas decisões.
- **Não reponha um item com velocidade zero.**
- **Não dimensione uma reposição sem descontar o que já está a caminho.** Pedir em dobro um item lento enterra dinheiro por anos.
- **Não invente uma velocidade, um prazo de entrega ou uma data de falta.** Histórico insuficiente é relatado por SKU.
- **Não pague nada aqui.** Pedidos são preparados, não pagos. Pagamento é `/pagar-contas`.
- **Não relate unidades sem valores em dinheiro.** O dono está decidindo sobre caixa, não sobre peças.

## Saída

**Entregue o plano de reposição conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o plano como página HTML no estilo da casa: total comprometido como bloco de número principal, em dinheiro, cada SKU em uma linha com velocidade, data de falta e tamanho da reposição em tabular-nums, e uma etiqueta em tudo que já está a caminho. Os documentos do pedido e qualquer arquivo de importação acompanham como arquivos de trabalho, não como segundas entregas.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; este resultado é uma decisão de compra, não um texto corrido.

## Depois da execução

Os pedidos saíram e um registro classificado espera as contas para a conferência. Quando elas chegarem, o próximo passo natural é "pague as contas": `/pagar-contas` roda a conferência, a verificação do caixa e a aprovação do pagamento. Também por perto: "previsão de caixa" (`prever-fluxo-de-caixa`), para ver o que os pedidos comprometidos fazem com os próximos 60 dias, e "feche o mês" (`/fechar-o-mes`), quando o período terminar. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
