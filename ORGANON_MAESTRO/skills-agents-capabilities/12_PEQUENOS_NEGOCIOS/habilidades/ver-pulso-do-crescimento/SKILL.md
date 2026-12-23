---
name: ver-pulso-do-crescimento
description: >
  Responde a uma pergunta do dono de um pequeno negócio: o motor de crescimento está mesmo
  funcionando? Puxa a tendência de vendas por canal, a conversão do funil, o retorno das
  campanhas, os melhores e piores produtos e o sentimento dos clientes do que estiver
  conectado, e termina com as três ações de crescimento que valem a pena nesta semana. É a
  irmã de ver-pulso-do-negocio, que cobre o lado financeiro. Use sempre que o dono
  perguntar como vão o marketing ou as vendas, se uma campanha se pagou, de onde vêm os
  contatos, por que o funil travou, quais produtos estão saindo, ou disser algo como "meu
  marketing funciona?", "checagem de crescimento", "como está o funil" ou "onde devo pôr
  meu dinheiro no mês que vem". Use mesmo quando ele citar um só canal, e não o
  crescimento em geral.
---

# Pulso do crescimento

Uma página que responde se o motor de crescimento está funcionando e o que fazer a respeito nesta semana.

Donos contam que puxam números de três painéis e tentam achar a história sozinhos. Aqui a história é a entrega, não os painéis.

## Etapa 1 — Puxar tudo em paralelo

Dispare todas as chamadas aos conectores em um único lote. Veja `referencias/fontes-de-dados.md` para a correspondência entre métrica e ferramenta. Buscas em série transformam isto em uma espera que ninguém aguenta duas vezes.

- **HubSpot** — negociações por fase, contatos novos, origem dos contatos, taxa de ganho, tempo de ciclo, negociações paradas
- **PayPal, Stripe, Square** — tendência de receita, número de transações, reembolsos
- **Shopify** — pedidos, receita por SKU, taxa de recompra
- **QuickBooks** — receita realizada, o número com que a contabilidade concorda
- **TikTok Ads** — gasto, impressões, cliques, resultados e custo por resultado por campanha na última semana, pelo conector nativo (`report_integrated_get`, últimos 7 dias contra os 7 anteriores), para que o gasto pago fique ao lado das vendas que diz gerar
- **Mailchimp** — análises de campanhas, comércio eletrônico e crescimento de público, com atribuição de receita nas campanhas
- **Gmail ou Microsoft 365** — volume de consultas recebidas e tempos de resposta
- **Avaliações públicas** — notas recentes e texto das avaliações, por pesquisa na web

Se uma fonte der erro ou faltar, registre e siga. Esta habilidade foi feita para dizer algo útil com um conector e algo excelente com seis.

**Zero conectores é um caminho previsto.** Peça exportações (negociações do CRM, um relatório de vendas, um CSV de desempenho de anúncios) e monte o mesmo pulso a partir de arquivos. Diga isso com clareza em vez de travar.

## Etapa 2 — Calcular as cinco visões

Leia `referencias/limites.md` para os limites. Calcule cada visão e atribua uma situação.

1. **Tendência por canal** — receita por canal neste período contra o anterior, e contra o mesmo período do ano passado quando houver
2. **Conversão do funil** — contatos recebidos, qualificados, oportunidades, ganhos; a taxa de conversão entre cada passo e onde está a maior perda
3. **Retorno das campanhas** — gasto contra receita atribuída por campanha, e custo por contato
4. **Desempenho dos produtos** — os três melhores e os três piores por receita e por taxa de crescimento
5. **Percepção dos clientes** — notas recentes, temas das avaliações, contestações, sinais de perda de clientes

Uma visão sem dados é marcada "n/d" e citada no apêndice. Ela não desaparece em silêncio.

## Etapa 3 — Achar a história real

É aqui que a habilidade mostra seu valor. Cinco visões isoladas ainda são um painel. O trabalho é conectá-las.

As conexões que mais importam:

- **Gasto subindo enquanto o custo por contato sobe** significa que o canal está saturando, não ganhando escala
- **Bom volume de contatos com taxa de ganho em queda** aponta para qualidade dos contatos ou velocidade de resposta, não para o marketing
- **Um produto carregando toda a tendência** significa que o crescimento é mais frágil do que o total sugere
- **Percepção caindo enquanto a receita se mantém** é o alerta precoce que aparece na receita dois meses depois
- **Uma fase em que o funil cai bruscamente** costuma valer mais do que qualquer campanha nova

Procure a única frase que explica o período. Comece por ela.

## Etapa 4 — Escrever as três ações

Todo pulso termina com exatamente três ações. Não cinco, não uma lista de tudo que foi notado.

Cada ação precisa de três coisas, ou não é uma ação:

- **O que fazer** — específico o bastante para começar hoje
- **Por quê** — o número deste pulso que a justifica
- **Quanto vale** — o tamanho aproximado da oportunidade ou do risco

Ordene por tamanho do impacto, não por facilidade. O dono sabe decidir o que é fácil; só este pulso pode dizer o que é grande.

Se a resposta honesta é que nada precisa mudar, diga isso. Um pulso que fabrica três ações toda semana ensina o dono a ignorá-las.

## Etapa 5 — Compor

Use a estrutura exata de `referencias/modelo-de-saida.md`. Inclua só seções com dados reais.

Regras de redação:

- Os números vêm primeiro, as palavras depois. Não "a mídia paga foi bem", e sim "a mídia paga trouxe 41 contatos a USD 18 cada, contra USD 31 no mês passado".
- Todo número leva sua comparação. Um valor sem base é uma percepção perdida.
- Cite a campanha, o produto, o canal ou o cliente específico. "Algumas campanhas foram mal" não serve.
- Nada de vocabulário de marketing que o dono não usa. Não "velocidade do topo do funil", e sim "quantos contatos novos chegaram e com que rapidez".
- Se uma seção não tem nada que valha dizer, escreva "Sem mudança relevante" e siga.

## Etapa 6 — Entregar a página do pulso

Junto do pulso na conversa, como acréscimo e nunca como substituto, entregue o pulso completo conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão. Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o pulso como página HTML no estilo da casa. Cada uma das cinco visões ganha um painel; tendência de receita, custo por contato e taxa de ganho são blocos de número com a comparação na linha de contexto; retorno das campanhas e desempenho dos produtos são tabelas com colunas de gasto e receita em tabular-nums; a situação de cada visão vira uma etiqueta (good, warn, critical, ou n/d em texto simples); as três ações fecham a página em painel próprio, em ordem.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; cinco visões se comparam melhor lado a lado em uma tela.

## Etapa 7 — Oferecer salvar, uma vez

Depois de apresentar, ofereça uma vez salvar o pulso como arquivo ou publicá-lo no Slack. Publicar no Slack é uma gravação externa, então só acontece com esse sim explícito: a oferta é o ponto de aprovação. Se sim, faça. Se não, ou sem resposta, siga. Não pergunte duas vezes.

Depois encerre com o que o pulso achou em uma linha, mais o próximo passo mais relevante e no máximo outros dois por perto:

- Se as ações apontam para conteúdo ou promoção: "o que devo promover" roda `planejar-conteudo`.
- Se o problema é o funil: "encha meu funil" roda `/ampliar-funil-de-vendas`.
- Para o equivalente financeiro: "como está o negócio" roda `ver-pulso-do-negocio`.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## Variantes de escopo

Muitas vezes o dono quer uma fatia, não o pulso inteiro:

- **"Como foi a campanha"** — só retorno das campanhas, mais a checagem de percepção
- **"Como está o funil"** — só conversão do funil e negociações paradas
- **"O que está vendendo"** — só desempenho dos produtos
- **"Estamos recebendo avaliações"** — só percepção
- **"Onde devo gastar no mês que vem"** — tendência por canal e retorno das campanhas, com as três ações voltadas ao orçamento

Dê a fatia que ele pediu. Não force o pulso completo em uma pergunta estreita.

## O que não fazer

- **Não peça permissão antes de puxar dados.** A habilidade foi acionada. Rode.
- **Não invente atribuição.** Se a receita de uma campanha não pode ser rastreada, diga que a atribuição não está disponível em vez de atribuir receita por palpite. Atribuição falsa já moveu orçamentos reais.
- **Não relate o valor previsto do CRM como receita.** Valores de negociações são esperanças; faturas são fatos. Rotule qual é qual.
- **Não conte duas vezes entre fontes.** Um pedido do Shopify liquidado no Stripe é uma venda só. Escolha uma fonte de receita e diga qual é.
- **Não conte duas vezes dentro de uma fonte.** O resumo de vendas por cliente retorna uma linha-resumo principal e uma linha de total separada para o mesmo cliente. Filtre as linhas marcadas como totais antes de ordenar clientes ou calcular concentração, ou o mesmo cliente aparece duas vezes na lista e a concentração sai alta demais.
- **Não fabrique urgência.** Se o crescimento está estável, o pulso deve parecer estável.
- **Não leia despesas nem margem no resumo do resultado do QuickBooks.** Some as linhas (`../../compartilhado/armadilhas-de-relatorios-quickbooks.md`, Armadilha 2).

## Arquivos de referência

- `referencias/fontes-de-dados.md` — correspondência entre conector e métrica, com alternativas
- `referencias/limites.md` — limites de situação para cada uma das cinco visões
- `referencias/modelo-de-saida.md` — estrutura exata da saída
- `referencias/armadilhas.md` — os modos de falha que produzem conselhos de crescimento errados com confiança

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
