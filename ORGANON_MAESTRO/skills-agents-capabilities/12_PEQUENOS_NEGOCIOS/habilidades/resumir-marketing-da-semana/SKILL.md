---
name: resumir-marketing-da-semana
description: >
  Entrega o resumo semanal de crescimento em uma só leitura: se o motor de crescimento
  funciona, o que os clientes dizem em público e em particular, o que os concorrentes
  realmente mudaram e as três ações de crescimento que valem a pena nesta semana. É a
  irmã, no crescimento, do resumo de segunda-feira: encadeia ver-pulso-do-crescimento e
  acompanhar-reputacao, acrescenta uma varredura de concorrentes na web e junta tudo em
  uma página, não em três relatórios. Oferece uma vez rodar toda semana e configura isso
  com um sim. Use sempre que o dono quiser uma checagem de crescimento, única ou
  recorrente, inclusive "como vai o marketing", "checagem de crescimento da semana", "me
  dê meu resumo de crescimento de segunda", "o que devo fazer pelo crescimento esta
  semana", "estamos ganhando ou perdendo lá fora" ou "configure uma atualização semanal de
  marketing". Use quando ele perguntar como o negócio cresce, e não como paga as contas.
---

Rode o resumo semanal de crescimento encadeando duas habilidades (`ver-pulso-do-crescimento`, para saber se o motor funciona, e `acompanhar-reputacao`, para o que os clientes estão dizendo) e acrescentando uma leitura dos concorrentes pela web. As três partes alimentam um resumo unificado; não são três relatórios grampeados.

Conectores: qualquer um entre PayPal, Shopify ou HubSpot basta para rodar. Apollo, Clay, Mailchimp, Square, Stripe e TikTok Ads acrescentam uma camada cada. O TikTok Ads fornece a camada paga à Etapa 1 por meio de ver-pulso-do-crescimento: gasto, resultados e custo por resultado da semana passada ao lado da tendência de vendas, relatados como afirmação da própria plataforma junto da contagem de contatos do CRM, nunca misturados (`../ver-pulso-do-crescimento/referencias/fontes-de-dados.md`). O Mailchimp fornece o canal de e-mail à Etapa 1 (a chamada `get_capabilities` dele precisa de `user_request` e de uma `category`; `../../compartilhado/formatos-de-chamada.md`): análise de campanhas com atribuição de receita e números de crescimento do público. Ele é só de leitura neste resumo: nada é redigido nem enviado daqui, e a receita atribuída é relatada como afirmação do próprio canal de e-mail ao lado dos números da plataforma e do CRM, nunca somada em um só valor. Sem nenhum deles, entram exportações CSV e avaliações coladas, e a leitura dos concorrentes roda pela web sem conector algum.

Período padrão: os últimos 7 dias para o pulso, os últimos 90 dias para avaliações e desde a última execução para a lista de concorrentes acompanhados.

## Etapa 1 — O motor está funcionando? (ver-pulso-do-crescimento)

Acione o fluxo da habilidade `ver-pulso-do-crescimento`. Puxe todos os conectores em um só lote paralelo; uma execução em série é uma espera que ninguém aguenta duas vezes.

**Entra:** o que estiver conectado, ou exportações. **Sai:** tendência por canal, conversão do funil, retorno das campanhas, desempenho dos produtos e sentimento, cada um com uma situação, e tudo que falta marcado como "n/d" em vez de sumir em silêncio.

**Passagem:** leve adiante a única frase que explica o período, mais a maior perda no funil e qualquer produto que carregue toda a tendência. Não leve o painel completo de cinco visões para o resumo unificado.

**Sem aprovação aqui.** O comando foi acionado; rode. Ler dados não é uma ação que exige aprovação.

## Etapa 2 — O que os clientes estão dizendo (acompanhar-reputacao)

Acione o fluxo da habilidade `acompanhar-reputacao`.

**Entra:** avaliações públicas, contestações do PayPal, chamados do HubSpot, conversas de e-mail com tom de reclamação e avaliações coladas ou exportadas quando nada as lê diretamente. **Sai:** três a cinco temas com citações literais, avaliações que precisam de resposta e clientes que sumiram.

**Passagem:** leve adiante os temas e a direção da nota. Leve as respostas redigidas como fila de aprovação separada, não como conteúdo do resumo.

**Aprovação:** nada é publicado sem o dono ler antes, uma avaliação de cada vez. Essa aprovação atravessa a cadeia intacta: um resumo unificado não vira autorização geral para responder em nome do dono.

Se a lista de clientes que sumiram valer o trabalho, indique `/reativar-clientes` em vez de começar rascunhos de reconquista dentro deste resumo.

## Etapa 3 — O que os concorrentes fizeram (pesquisa na web)

Rode esta parte aqui mesmo; ela não precisa de conector. Verifique a lista salva de concorrentes acompanhados pelo dono (ou peça três ou quatro nomes na primeira vez e salve-os) e percorra fontes públicas: o site e as páginas de preços deles, atividade em redes sociais e anúncios, vagas de emprego e qualquer notícia. Acrescente as notas de negociações ganhas e perdidas do HubSpot quando ele estiver conectado.

**Sai:** o que mudou, com fatos observados e inferências rotulados em separado e tudo datado. Nunca apresente uma inferência como observação.

**Passagem:** leve adiante só mudanças relevantes. Uma semana parada é relatada como semana parada: três linhas, sem enchimento. Essa honestidade é o que dá força à semana em que algo real acontece.

**Aprovação:** nada age com base nessas informações. Uma mudança de preço ou uma campanha é decisão do dono.

## Etapa 4 — Unir em um só resumo

Esta é a etapa que faz o comando valer a pena, então não a encurte.

A saída é **uma página**, não três seções entregues intactas. Leia as três entradas juntas e ache onde uma explica a outra. As ligações que costumam importar:

- Sentimento caindo enquanto a receita se mantém é o aviso antecipado que aparece na receita dois meses depois.
- A mudança de preço de um concorrente contra um produto de margem já apertada é uma decisão, não uma nota.
- Taxa de vitórias caindo com bom volume de contatos, mais avaliações reclamando do tempo de resposta, é uma história só contada duas vezes.
- Uma lista crescente de clientes que sumiram junto de uma nova unidade de um concorrente é perda de clientes com causa conhecida.

Estrutura:

1. **Manchete** — a única coisa que importa nesta semana, em uma frase
2. **Como foi o crescimento** — os números, cada um com sua comparação
3. **O que os clientes disseram** — temas com citações literais
4. **O que mudou ao seu redor** — movimentos dos concorrentes, observados e datados
5. **Faça estas três coisas nesta semana** — exatamente três, em ordem de tamanho do impacto

Toda ação precisa de: o que fazer, o número deste resumo que a justifica e mais ou menos quanto vale. Ordene por impacto, não por facilidade: Ray Okonkwo consegue julgar o que é fácil; só o resumo pode dizer o que é grande.

Se a resposta honesta é que nada precisa mudar, diga isso. Um resumo que fabrica três ações toda semana ensina o dono a ignorar todas.

## Etapa 5 — Oferecer a recorrência, uma vez

Ofereça rodar isto toda semana. Pergunte uma vez. Com um sim, defina o agendamento e confirme o dia e a hora. Com um não ou sem resposta, siga e não pergunte de novo na mesma execução.

Cada execução agendada se compara com a anterior e avança a base de comparação, porque mudança só significa algo contra uma base.

## Pontos de aprovação (obrigatórios)

- Nenhuma resposta pública a avaliação é publicada sem aprovação de cada avaliação.
- Nenhuma mensagem de reconquista sai deste comando; isso é `/reativar-clientes`.
- Nenhuma ação de preço ou campanha é tomada com base em informações de concorrentes. Recomende e pare.
- A recorrência só é definida com um sim explícito.
- Se um conector falhar, cite-o na linha de fontes e continue. Uma lacuna nomeada é informação; uma silenciosa parece boa notícia.

## O que não fazer

- **Não grampeie três relatórios.** A entrega é um resumo unificado com três ações no fim. Se a saída parece uma seção de crescimento, depois uma de avaliações, depois uma de concorrentes, sem nenhuma frase que as ligue, falhou.
- **Não encha uma semana parada.** "Nada relevante mudou" protege a credibilidade da semana em que algo mudou.
- **Não invente atribuição nem um movimento de concorrente.** Os dois são repetidos a outras pessoas.
- **Não relate o valor previsto do CRM como receita.** Valores de negociações são esperanças; faturas são fatos.
- **Não pergunte sobre o agendamento mais de uma vez.**
- **Não passe de três ações.** Quatro é uma lista de tarefas que ninguém executa.
- **Não leia despesas nem margem do resumo do resultado do QuickBooks.** O `totalExpenses` dele pode ser zero contra linhas reais; some as linhas ou use `monthlyBreakdown` (`../../compartilhado/armadilhas-de-relatorios-quickbooks.md`, Armadilha 2).

## Saída

Uma página na conversa, com as três ações no fim. Ofereça uma vez salvar como arquivo ou publicar no Slack e depois pare de perguntar.

Entregue também o resumo unificado conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão. Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o resumo como página HTML no estilo da casa. Uma página que espelha a união: blocos de número de crescimento para os valores principais, um painel de temas de sentimento com citações literais, a lista de mudanças dos concorrentes datada e rotulada como observada ou inferida, e um painel com as três ações no fim. O resumo na conversa continua: o artefato é um complemento, nunca a única cópia.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; um resumo semanal é lido por alto, não arquivado.

## Oferta de encerramento

Termine com uma linha sobre o que foi entregue: a manchete da semana e as três ações. Depois ofereça o próximo passo mais relevante com a frase-gatilho exata, em geral "reconquiste clientes que sumiram" (`/reativar-clientes`), quando essa lista valer o trabalho. Ofereça no máximo outros dois da tabela do roteador, como "o que devo promover?" (`planejar-conteudo`) ou "para quem devo ligar?" (`priorizar-contatos`). No máximo três ofertas, e nunca ofereça de novo algo que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
