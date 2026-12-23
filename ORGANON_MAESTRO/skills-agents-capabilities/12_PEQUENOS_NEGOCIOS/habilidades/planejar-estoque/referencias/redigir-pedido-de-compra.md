# Redação de pedidos de compra e e-mails a fornecedores

Transformar uma lista de compras aprovada em documentos, e o ponto de aprovação diante dos dois.

---

## O ponto de aprovação

Um pedido de compra compromete o dinheiro do dono e um e-mail a fornecedor sai com o nome dele. Nenhum dos dois acontece sem um sim explícito.

Declare antes de perguntar:

> Ferguson: 8 itens, 640 unidades, USD 4,180. Watsco: 3 itens, USD 2,290.
> Total de USD 6,470 em dois pedidos de compra. Redijo?

**O total em dinheiro vem antes da pergunta.** O dono está decidindo sobre dinheiro, e unidades sozinhas não lhe dizem o que precisa saber.

Aprove por fornecedor, não por lista de compras. Um dono pode querer o pedido da Ferguson hoje e o da Watsco na semana que vem, e forçar um sim de tudo ou nada recebe um não.

---

## Estrutura do pedido de compra

Um pedido por fornecedor. Conteúdo padrão:

- Número do pedido, seguindo a numeração que o dono já usa, se houver; pergunte em vez de começar uma série nova
- Data, e a data de entrega pedida com base no prazo de entrega
- Endereço de entrega e de cobrança
- Itens: SKU, descrição, quantidade, embalagem ou unidade de medida, preço unitário, preço total da linha
- Subtotal, frete esperado, total
- As condições do dono, a forma de pagamento e o contato

**Use o último preço conhecido por item e diga de quando ele é.** Um preço de quatro meses atrás serve para trabalhar; um preço apresentado como atual quando não é prepara uma discussão de divergência mais tarde. Quando não houver preço conhecido, deixe em branco em vez de adivinhar: o fornecedor põe o preço.

---

## E-mail ao fornecedor

Leia o perfil de voz compartilhado em `../../../compartilhado/perfil-de-voz.md` antes de escrever. Estes e-mails saem com o nome do dono para pessoas com quem ele tem relações de verdade, e uma mensagem com cara de programa prejudica isso.

Seja breve. O conteúdo útil é:

- O que está sendo pedido, ou uma referência ao pedido de compra anexo
- Até quando precisa, e por quê, se o prazo for apertado
- Qualquer pergunta: disponibilidade, uma substituição, uma conferência de preço
- Como o dono quer a confirmação

O que evitar: pedir desculpas por comprar, explicar demais e qualquer gentileza que o dono não escreveria de fato.

**Uma pergunta de preço vale a inclusão quando o último preço conhecido está velho.** Perguntar "ainda está USD 14.80 a caixa?" custa uma linha e evita a divergência que `processar-contas-a-pagar` sinalizaria quando a conta chegasse.

---

## Substituições e pendências de entrega

Quando um fornecedor volta com uma substituição ou uma entrega parcial:

- Recalcule os dias de cobertura com o que vem de fato, não com o que foi pedido
- Relate a diferença e se ela muda a data de ruptura
- Nunca aceite uma substituição em nome do dono. Um número de peça diferente é uma decisão sobre o que vai no trabalho de um cliente

---

## Passagem para contas a pagar

Quando o QuickBooks ou o NetSuite está conectado, os pedidos de compra aprovados entram no sistema contábil para que `processar-contas-a-pagar` rode a conferência de três vias quando a conta chegar. Isso fecha o ciclo: o que foi pedido, o que chegou, o que foi cobrado.

Quando não estão conectados, guarde os pedidos como arquivos e diga ao dono que eles são o registro de conferência. Um pedido de compra que ninguém acha depois é um pedido que não pega uma cobrança a mais.

---

## Ritmo na agenda

Com o Google Calendar conectado, ofereça um bloco recorrente para a revisão de reposição, semanal ou a cada duas semanas, conforme os prazos de entrega.

Isto funciona muito melhor como ritmo do que como emergência. Um dono que olha a lista de compras toda terça-feira por vinte minutos raramente fica sem estoque. Um que olha quando um cliente pede algo já tem o problema.

Ofereça uma vez. Se ele recusar, não pergunte de novo.

---

## Exemplo resolvido

O pedido de junho de Ray, depois da aprovação.

**PO 2041 — Ferguson Supply**, pedido para 12 de jun
- 240 un, filtro Merv 11 20x25x1, USD 3.70 un, USD 888.00
- 24 un, capacitor 45/5, USD 11.40 un, USD 273.60
- 6 un, contator 2 polos 30A, USD 18.90 un, USD 113.40
- Subtotal USD 1,275.00, frete nas condições de sempre

E-mail redigido para o representante de Ray, três frases, perguntando se o preço do filtro ainda vale e confirmando a entrega de quinta-feira. Retido para a aprovação de Ray antes do envio.
