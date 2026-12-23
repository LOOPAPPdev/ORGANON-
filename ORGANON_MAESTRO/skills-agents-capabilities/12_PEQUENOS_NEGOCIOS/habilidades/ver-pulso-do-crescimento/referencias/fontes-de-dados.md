# Fontes de dados

Qual conector responde a qual parte do pulso. Puxe em um lote paralelo.

---

## HubSpot — o funil

A espinha desta habilidade. Sem ele, a conversão do funil fica indisponível e o pulso se apoia na tendência de receita.

| Visão | O que puxar |
|---|---|
| Conversão do funil | Negociações por fase, com datas de criação e fechamento |
| Volume de contatos | Contatos criados no período, com a propriedade de origem |
| Mistura de origens | Contatos agrupados pela origem original |
| Taxa de ganho | Negociações ganhas divididas pelas resolvidas |
| Tempo de ciclo | Mediana de dias da criação ao fechamento, só negociações ganhas |
| Negociações paradas | Negociações sem atividade há 14+ dias, ou com data de fechamento no passado e ainda abertas |
| Velocidade de resposta | Tempo da criação do contato até a primeira atividade registrada |

**Cuidado com o valor das negociações.** É uma previsão, não receita. Nunca apresente funil ponderado como dinheiro ganho.

**Alternativa:** uma exportação de negociações do CRM em CSV dá as mesmas visões do funil.

---

## Fontes de receita

| Fonte | Melhor para |
|---|---|
| QuickBooks | Receita realizada, o número que bate com a contabilidade |
| Stripe, PayPal | Momento da liquidação, tarifas, reembolsos, receita de assinaturas |
| Square | Receita presencial e por local |
| Shopify | Número de pedidos, receita por SKU, taxa de recompra |

**Escolha uma como fonte de receita por pulso e diga qual.** Quando o QuickBooks está conectado, ele vence; processadores e lojas fornecem então só as divisões por canal e produto. Somar entre eles conta duas vezes, às vezes por mais do dobro.

**Depois evite contar duas vezes dentro dessa única fonte.** O resumo de vendas por cliente do QuickBooks emite uma linha-resumo principal e uma linha de total separada para o mesmo cliente sempre que há subclientes ou trabalhos. As duas trazem o mesmo valor, e a própria lista de principais clientes do relatório contém ambas. Filtre as linhas cujo tipo nos metadados as marca como total antes de ordenar clientes ou calcular concentração; senão um cliente ocupa duas posições na ordem e a concentração fica inflada.

---

## Plataformas de anúncios

| Fonte | O que puxar |
|---|---|
| TikTok Ads | Conector nativo. `report_integrated_get` no nível de campanha para os últimos 7 dias e os 7 anteriores: gasto, impressões, cliques, resultados, custo por resultado. Antes, `advertiser_info_get` para confirmar a conta. As mesmas leituras e armadilhas de `gerenciar-anuncios` (`../../gerenciar-anuncios/SKILL.md`); leia lá antes da primeira chamada |
| Google Ads | Não ligado a esta habilidade; peça uma exportação CSV. O conector em si fica em `gerenciar-anuncios` |

**Honestidade na atribuição.** As plataformas de anúncios informam as conversões que alegam. O CRM informa os contatos que recebeu. Raramente concordam, e a diferença não é um defeito. Relate os dois e cite a diferença em vez de escolher o mais favorável.

---

## Mailchimp — e-mail como canal

| Visão | O que puxar |
|---|---|
| Retorno das campanhas | Análises de campanhas com atribuição de receita: aberturas, cliques e receita atribuída por campanha |
| Tendência por canal | Análises de comércio eletrônico, para a fatia de receita atribuída ao e-mail |
| Volume de contatos | Análises de crescimento de público: assinantes ganhos e perdidos no período |

**A mesma honestidade na atribuição se aplica.** A receita atribuída do Mailchimp é a alegação do Mailchimp,
ao lado da alegação da plataforma de anúncios e do registro do CRM. Relate-a como o número
próprio do canal de e-mail e cite a diferença. Nunca a misture em um só valor combinado.

**Neste plugin o Mailchimp só lê e redige.** Ele não tem caminho de envio aqui, e seu
planejador de campanhas recusa um pedido de campanha única: só produz planos
multicanal. Trate a lista de público em si como indisponível para exportação, a menos que uma chamada
realmente a retorne.

**Um erro de autenticação ou login é estado do conector, não falta de dados.** Se as chamadas ao Mailchimp falharem
com erro de login expirado ou de autorização, a linha do apêndice deve dizer "Mailchimp:
a conexão precisa ser reautorizada; reconecte em Conectores e rode de novo", não "sem
dados de e-mail". Cite a correção e continue o pulso sem as visões de e-mail. Antes de
escrever essa linha, confira se o erro não veio do registro do próprio plugin
(`pequenos-negocios:intuit-mailchimp`, a chave do manifesto) enquanto a entrada do Mailchimp do dono está ativa; se a
entrada do dono funciona, use-a e não diga nada sobre reconectar
(`../../../compartilhado/neutralidade-de-conectores.md`, "Um conector, dois registros").

---

## Percepção

| Fonte | O que puxar |
|---|---|
| Avaliações públicas | Avaliações recentes no Google, Yelp e sites do setor, por pesquisa na web |
| PayPal, Stripe | Número e motivos de contestações e estornos |
| Gmail ou Microsoft 365 | Reclamações recebidas, pedidos de cancelamento, pedidos de reembolso |
| HubSpot | Volume e temas dos chamados, se o atendimento roda no CRM |

A percepção é o indicador antecedente deste pulso. Ela se move antes da receita, e é exatamente isso que justifica incluí-la.

---

## O caminho por arquivo enviado

Um modo de primeira classe, não um reduzido. Muitos donos deste segmento não têm nenhum conector limpo do lado do crescimento.

O que pedir, em linguagem simples:

- "Exporte suas negociações do CRM" — conversão do funil
- "Exporte seu relatório de vendas do mês" — desempenho por canal e produto
- "Baixe o CSV de desempenho das campanhas no Ads Manager" — retorno das campanhas
- "Cole suas avaliações recentes" — percepção

Leia a linha de cabeçalho, mapeie as colunas e monte o pulso idêntico. Se faltar uma coluna necessária, cite-a ("não há coluna de origem, então não consigo separar os contatos por canal") em vez de descartar a visão em silêncio.

---

## Regra da busca em paralelo

Todas as chamadas saem em um lote. Este pulso costuma tocar cinco ou seis sistemas.

Registre as falhas internamente e liste-as uma vez no apêndice. Nunca mostre um erro de conector no meio do resumo: o dono perguntou sobre crescimento, não sobre integrações.
