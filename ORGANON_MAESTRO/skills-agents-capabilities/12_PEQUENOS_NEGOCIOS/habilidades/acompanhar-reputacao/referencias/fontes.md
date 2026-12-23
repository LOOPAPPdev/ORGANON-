# Fontes

Uma espinha obrigatória; todo o resto aprofunda. A habilidade funciona no primeiro dia
sem absolutamente nada conectado.

| Fonte | Situação | O que ela dá |
|---|---|---|
| Um CRM (HubSpot, Monday.com, Salesforce, Zoho CRM), um conector de pagamentos (PayPal, Square, Stripe) **ou** uma loja (Shopify, Square) | Obrigatória: uma de qualquer das três categorias | Chamados e comentários; contestações e reembolsos; ou histórico de pedidos (quem comprou o quê e quando) mais padrões de atendimento e reembolso |
| Central de atendimento (Zoho Desk) | Opcional | Chamados por cliente, prioridade e status: reclamações nas palavras do próprio cliente |
| Gmail | Opcional | Linguagem de reclamação e elogio nas conversas |
| Pesquisa na web | Sempre disponível | Avaliações visíveis ao público no Google, Yelp, Facebook |
| Avaliações coladas ou exportadas | Sempre disponível | A melhor fonte que existe, com datas e notas |

---

## Avaliações públicas

**Preferida: uma exportação.** O Google Business Profile e o Yelp deixam o dono
baixar as avaliações. Uma exportação traz a nota, a data, o nome do avaliador e o
texto completo, e inclui avaliações que a página pública esconde em outras páginas. Peça uma
na primeira vez que esta habilidade rodar; leva dois minutos do dono e melhora
toda execução seguinte.

**Alternativa: o que está visível na web.** Busque as páginas públicas de avaliações do
negócio e leia o que aparecer. É realmente útil e realmente parcial:
as páginas cortam, dividem e reordenam. Diga isso na seção Fontes em vez
de apresentar uma leitura parcial como completa.

**Também serve: texto colado.** O dono solta avaliações na conversa. Marque-as
com `[Review]` como qualquer outra fonte e use-as.

Ao contar, nunca junte uma média de notas entre fontes. A média do Google
e a do Yelp são números diferentes sobre populações diferentes, e um
dono que repetir um valor misturado a um cliente estará errado.

---

## Contestações e chamados

**Contestações do PayPal.** Busque contestações abertas na janela. O PayPal limita
com rigor janelas de datas amplas. No primeiro erro de limite, pare, registre
`PayPal: rate-limited — not included` em Fontes e continue. Não tente de novo
em silêncio; sugira uma janela menor.

**Contestações e reembolsos do Stripe.** `GET /v1/disputes` criadas na janela
(via `stripe_api_read`), com `reason` e `status`; `GET /v1/refunds` para
a mesma janela, já que uma sequência de reembolsos de um produto é um tema
antes de ser uma avaliação. O `evidence_details.due_by` de uma contestação é um prazo:
mostre toda contestação aberta na lista "faça estas três coisas".

**Contestações do Square.** O endpoint de contestações via `make_api_request` para a
janela. O mesmo tratamento do Stripe.

**Chamados e comentários do HubSpot.** Busque chamados abertos e fechados há pouco, mais
os envios de comentários. Zero chamados é um estado legítimo para um portal novo ou
pequeno: registre `HubSpot tickets: 0` e siga. Só aponte um problema de conector
quando a própria autenticação falhar.

**Chamados do Zoho Desk.** `getTickets` para a janela (`receivedInDays` 30 ou
90 para corresponder; ordene por `recentThread`), depois `getThreads` naqueles cujo
assunto soa como reclamação, para o texto literal. `getTicketsMetrics` dá as
contagens de abertos, atrasados e em espera para o cabeçalho. Chamados abertos com prioridade
High entram na contagem de contestações e chamados, não só na lista de temas.
`getTickets` rejeita um parâmetro `include`; peça campos extras com
`fields`.

---

## E-mail

Procure na janela conversas com linguagem de reclamação e elogio. Lista
inicial, ampla de propósito, em inglês e em português:

```
refund  cancel  unhappy  issue  problem  disappointed  frustrated  broken
late  slow  wrong  missing  never again  took forever  thank you  lifesaver
recommend  great job

reembolso  cancelar  insatisfeito  problema  decepcionado  frustrado  quebrado
atrasado  lento  errado  faltando  nunca mais  demorou uma eternidade  obrigado
salvou  recomendo  ótimo trabalho
```

Clientes raramente usam a palavra "decepcionado". Escrevem "demorou uma eternidade" e
"nunca mais". Incluir demais é barato aqui, porque a extração de temas filtra
o ruído; uma lista estreita de palavras perde temas inteiros em silêncio.

Puxe o assunto e uma ou duas frases nas palavras do próprio cliente,
o bastante para citar literalmente depois.

---

## Shopify

Tratado em `sinais-de-perda-de-clientes.md`. Em resumo: pedidos, tempos de atendimento e
reembolsos, lidos como comportamento, não opinião.

---

## Relatar o que você obteve

Toda execução termina com um bloco Fontes honesto. Contagens e falhas citadas:

```
Fontes puxadas — 28 de abr a 27 de jul

  Avaliações do Google (exportação)  14
  Yelp (web, parcial)                 6   — a página mostra só as mais recentes
  Contestações do Stripe              3
  Reembolsos do Stripe                7
  Chamados do HubSpot                 0
  Chamados do Zoho Desk              12   — 2 abertos, prioridade High
  Conversas do Gmail                 11
  Pedidos do Shopify                182
```

Cite em cada linha o conector que foi de fato lido (o exemplo acima é de um
negócio com Stripe e Zoho Desk; um com PayPal e HubSpot lista esses). O travessão
importa tanto quanto os números. Uma fonte ausente é idêntica a uma
fonte sem nada de ruim, a menos que seja citada.
