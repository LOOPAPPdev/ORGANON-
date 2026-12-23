---
name: ver-pulso-do-negocio
description: >
  Produz um retrato do negócio em uma página, com todas as áreas, para donos de pequenas
  empresas: posição de caixa (sistema contábil: MYOB, NetSuite, QuickBooks, Xero ou Zoho
  Books), tendência de vendas (PayPal/Square/Stripe), movimento do funil (HubSpot),
  compromissos da semana (Calendar), itens urgentes a vigiar (Gmail ou M365, Slack) e a
  única coisa mais importante que precisa de atenção hoje. Tenta por conta própria todos
  os conectores disponíveis e se ajusta ao que está conectado: um conector dá um retrato
  parcial; todos dão o quadro completo. Ative quando o usuário perguntar como vai o
  negócio, quiser um retrato, um resumo diário, um resumo de sexta-feira ou disser algo
  como "o que estou deixando passar" ou "me atualize sobre o negócio". O resumo de início
  de semana vai para /resumir-a-semana, que roda esta habilidade como primeiro elo.
---

# Pulso do negócio

Um pedido, uma página. Puxe dados reais de todas as ferramentas conectadas, reúna-os em um só resumo fácil de percorrer e mostre a coisa mais importante para agir hoje. Faça o trabalho: não peça ao usuário ajuda para achar os dados.

## Etapa 1 — Puxar dados em paralelo

**Dispare todas as chamadas de conectores em um só lote paralelo**; veja em `referencias/fontes-de-dados.md` a correspondência exata entre ferramenta e métrica. Não puxe em série; a latência transforma uma habilidade de 30 segundos em uma espera dolorosa.

Conectores a tentar ao mesmo tempo:

- **QuickBooks** — saldo de caixa, receita do mês até agora, recebíveis em aberto, faturas vencidas
- **Xero** — a mesma leitura contábil para quem usa Xero: posição de caixa, recebíveis, tendência do resultado
- **Zoho Books** — a mesma leitura contábil para quem usa Zoho: saldos bancários, receita faturada, faturas vencidas (sem endpoint de resultado, então a linha de receita é a receita faturada e diz isso)
- **PayPal / Square** — repasses de 7 dias, tendência de vendas, transações com falha ou pendentes
- **Stripe** — repasses e tendência de vendas, pagamentos com falha e novas contestações; uma contestação nova vai direto para a lista de atenção (se conectado)
- **Ramp** — gasto da semana no cartão da empresa e saldo da conta, só leitura (se conectado)
- **Gusto** — data e valor da próxima folha, o maior compromisso de caixa da semana (se conectado)
- **TikTok Ads** — gasto com anúncios, resultados e custo por resultado da semana passada, para que o gasto pago apareça ao lado das vendas que diz gerar (se conectado)
- **Expensify** — gasto de cartão da semana passada e despesas sem comprovante, só leitura, para que surpresas de gasto apareçam antes da correria do fim do mês (se conectado)
- **HubSpot** — funil por fase, negociações movidas/fechadas, negociações que esfriaram, novos contatos
- **Google Calendar** — principais reuniões, prazos e eventos desta semana e dos próximos 7 dias
- **Gmail ou Microsoft 365** — conversas marcadas como urgentes, reclamações de clientes, pedidos com prazo
- **Slack / Teams** — sinais internos urgentes, conversas que precisam da atenção do dono
- **RingEx Chat** — a mesma leitura de sinais internos para quem usa RingEx: mensagens urgentes da equipe que precisam do dono (se conectado)
- **DocuSign** — envelopes parados sem assinatura, apontados quando passam de alguns dias: dinheiro esperando uma assinatura (se conectado)
- **Zoho Desk** — chamados abertos, escalonamentos (se conectado)
- **Shopify** — pedidos, receita, tendência de vendas e problemas de entrega, para que um comércio veja seu dia real (se conectado)
- **Square** — problemas de entrega (se conectado)

Se um conector der erro ou não retornar dados, registre internamente e siga. Nunca trave o pulso por causa de uma única integração ruim.

**Alternativa do QuickBooks**: se o QBO retornar um estado inesperado (conta não conectada, sincronização pendente, resposta vazia), marque a seção Caixa como "n/d — QuickBooks indisponível" e siga. Não tente de novo nem peça ao usuário para reconectar.

**Alternativa do Gmail**: a autenticação do Gmail falha de vez em quando. Se a chamada der erro, pule a seção Lista de atenção em silêncio e registre "Gmail indisponível" no apêndice; não mostre um erro no meio do pulso.

**Nada conectado é um caminho previsto, não uma falha.** Se todos os conectores estiverem indisponíveis, não pare e não mande o dono conectar coisas. Pergunte uma vez, em uma mensagem curta, os poucos números que sustentam o pulso:

- Dinheiro no banco agora e, mais ou menos, quanto era há uma semana
- Algo vencido: faturas que devem a ele, contas que ele deve
- Vendas desta semana contra uma semana normal, mesmo por alto
- Algo que já o preocupa nesta semana

Monte o mesmo pulso de uma página com essas respostas, rotule a linha de fonte como "informado pelo dono, não puxado" e pule toda seção para a qual ele não tinha número. Se preferir não digitar números, indique as habilidades irmãs que rodam com um arquivo exportado (`prever-fluxo-de-caixa` e `criar-relatorio` aceitam CSV) e diga com clareza que isso dá um quadro parcial, não o completo.

## Etapa 2 — Calcular as métricas

Leia `referencias/limites.md` para os cortes de vermelho/amarelo/verde. Calcule:

- **Contas a receber por idade** — faturas abertas do QuickBooks agrupadas por dias desde o vencimento (0–30, 31–60, 61+)
- **Cobertura do funil** — funil ponderado do HubSpot ÷ meta de receita mensal
- **Tendência de receita** — receita deste mês no QBO contra o mês anterior (ou 7 dias de PayPal/Square contra os 7 dias anteriores)

Dê uma situação 🟢/🟡/🔴 a cada seção. Se uma fonte não retornou nada, marque a métrica como "n/d" e registre no apêndice.

## Etapa 3 — Apontar riscos por iniciativa própria

Procure itens em que se possa agir. Toda entrada de risco deve citar um registro específico e um próximo passo: "algumas faturas vencidas" não serve; "USD 3,400 da Acme Corp, 47 dias de atraso, sem resposta desde 12 de março" permite agir.

- Faturas do sistema contábil vencidas há > 30 dias: cite cliente, valor, dias de atraso
- Negociações do HubSpot sem atividade há 7+ dias, ou com data de fechamento no passado e ainda abertas
- Conversas de e-mail marcadas como urgentes ou que contenham "escalonamento", "reclamação", "cancelar", "reembolso" (em inglês: "escalation", "complaint", "cancel", "refund")
- Transações com falha ou pendentes no PayPal/Square/Stripe acima do limite de `referencias/limites.md` (200 na moeda do negócio)

## Etapa 4 — Montar a saída

Use o modelo exato de `referencias/modelo-de-saida.md`. Inclua só as seções com dados reais; omita os títulos de conectores que não estavam disponíveis. Ajuste a profundidade ao contexto: um "como estamos indo" casual recebe um relatório mais completo; "retrato rápido antes de uma ligação" recebe um mais enxuto.

Ligar dados entre conectores é onde esta habilidade se paga. Se uma mensagem do Slack se liga a uma negociação parada no HubSpot, mostre essa ligação na seção Prioridade nº 1. Essa síntese é o que torna o pulso mais útil do que verificar cada ferramenta em separado.

Regras de escrita:
- Os números vêm antes, as palavras depois. Nunca escreva "a receita está saudável": escreva "USD 43k neste mês, ▲ 8% sobre o mês anterior" e deixe o dono julgar.
- Todo número traz a variação contra o período anterior, quando houver. Retratos absolutos (saldo de caixa) também mostram a variação semanal.
- Nomes e valores, não adjetivos. "USD 4,200 da Acme, 23 dias de atraso" vence "alguns recebíveis preocupantes".
- Sem enchimento. Se uma seção não tem nada que valha relatar, escreva "Sem mudanças relevantes" e siga.

## Etapa 5 — Entregar a página do pulso

Junto com o pulso na conversa, nunca no lugar dele, entregue o pulso completo conforme
a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.
Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo
compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o pulso como página HTML no
  estilo da casa. Saldo de caixa, receita do mês até agora e funil ponderado são blocos de número,
  com as variações como linhas de contexto; o 🟢/🟡/🔴 de cada seção vira uma etiqueta de
  situação (good, warn, critical); os riscos da lista de atenção são uma tabela com
  colunas de valor em tabular-nums; a Prioridade nº 1 ganha painel próprio no topo;
  os conectores indisponíveis vão em uma linha discreta de apêndice.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; um pulso é lido por alto, não arquivado.

## Etapa 6 — Exportar e compartilhar (uma vez)

Depois de apresentar o pulso, ofereça uma vez:
- "Quer que eu salve isto como arquivo?" (use o conector de arquivos, se disponível; isso significa uma cópia no drive dele, não um segundo HTML para baixar ao lado do artefato)
- "Publico isto no seu Slack?" (só se o Slack estiver conectado e o usuário confirmar; gravar no Slack exige aprovação explícita)

Se ele disser sim, faça. Se disser não ou não responder, siga; não pergunte de novo.

## Depois da execução

Encerre com uma linha sobre o que o pulso cobriu e depois o próximo passo mais
relevante, com no máximo outros dois próximos:

- Se caixa ou contas a receber ficaram em vermelho: "quem me deve dinheiro" roda `cobrar-faturas`.
- Se as dúvidas de crescimento dominam: "meu marketing está funcionando?" roda `ver-pulso-do-crescimento`.
- Para tornar isto recorrente: "resumo de segunda" roda `/resumir-a-semana` toda semana.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## Variações de alcance

O dono pode pedir um recorte menor:

- **"Só o caixa" / "checagem financeira"** → só Caixa e finanças + riscos ligados a contas a receber
- **"Só o funil" / "checagem das negociações"** → só a seção Funil + riscos de negociações paradas
- **"Lista de atenção" / "algo urgente?"** → só a Lista de atenção + todos os riscos, sem seções de métricas
- **"Retrato rápido antes de uma ligação"** → só o resumo + Prioridade nº 1, sem seções completas

## O que não fazer

- **Não peça permissão antes de puxar dados.** Se a habilidade foi acionada, rode. Perguntar "devo verificar o QuickBooks?" anula todo o propósito.
- **Não invente nem estime números.** Se uma fonte não retornou nada, diga "n/d" explicitamente. Nunca preencha uma lacuna com palpite.
- **Não pule a variação.** Um número sem comparação é uma informação perdida. Se não há base do período anterior, diga "(sem base anterior)" em vez de omitir o campo.
- **Não mostre erros de conector no meio do pulso.** Registre-os no apêndice. O pulso abre com o que foi entregue.
- **Não confie em um objeto de resumo do QuickBooks.** Despesas, margem e faixas de contas a pagar por idade vêm das linhas ou da chamada de detalhe (`../../compartilhado/armadilhas-de-relatorios-quickbooks.md`).

## Mais fontes e predefinições agendadas

Leia `referencias/fontes-v2.md` para a correspondência:

- **Shopify** — pedidos, receita e situação das entregas, para que um comércio veja seu dia real no pulso
- **Qualquer sistema contábil** — MYOB, NetSuite, QuickBooks, Xero ou Zoho Books alimentam a seção Caixa e finanças; são equivalentes (`../../compartilhado/neutralidade-de-conectores.md`). Com dois conectados, o dono nomeia um como fonte oficial dos totais

O pulso ainda se monta com o que estiver conectado e se reduz sem quebrar: um conector dá um pulso parcial, o conjunto completo dá o quadro completo.

### Predefinições agendadas

Esta habilidade pode ser agendada, e a predefinição decide o formato:

| Predefinição | Quando | Formato |
|---|---|---|
| Segunda-feira | Começo da semana | Pulso completo, olhando para a frente. O que vem e o que precisa de atenção |
| Sexta-feira | Fim da semana | Balanço. O que andou, o que fechou, o que atrasou |

O agendamento é uma propriedade desta habilidade, não motivo para um comando separado.

Ofereça uma recorrência uma vez, depois de um pulso que o dono achou útil. Não pergunte duas vezes.

## Arquivos de referência

- `referencias/fontes-de-dados.md` — correspondência exata entre ferramenta do conector → métrica, com alternativas
- `referencias/limites.md` — cortes de 🟢/🟡/🔴, ajustáveis por dono
- `referencias/modelo-de-saida.md` — estrutura exata em markdown; não se desvie dela
- `referencias/armadilhas.md` — modos de falha conhecidos (estados do QB, autenticação do Gmail, gravação no Slack)

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
