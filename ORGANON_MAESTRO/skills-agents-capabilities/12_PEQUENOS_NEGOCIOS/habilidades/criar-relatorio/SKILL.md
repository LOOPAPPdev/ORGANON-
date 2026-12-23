---
name: criar-relatorio
description: >
  Transforma a descrição em palavras simples de um relatório recorrente em um relatório
  real e repetível: define as métricas, puxa os dados das fontes conectadas, entrega um
  resumo na conversa e uma planilha XLSX, e salva a definição para o mesmo relatório rodar
  de novo sob demanda ou com agendamento. Atende desde "vendas por loja comparadas ao ano
  passado" até contas a receber por idade ou mão de obra como percentual da receita.
  Funciona por completo com um CSV ou XLSX enviado quando não há conector. Use sempre que
  o dono pedir um relatório, painel, pacote de indicadores, resumo de métricas ou números
  recorrentes, inclusive "acompanhe isto toda semana", "preciso ver estes números todo
  mês", "monte um relatório sobre", "o mesmo relatório da última vez" ou "monte um painel
  de indicadores". Use mesmo quando ele citar as métricas sem usar a palavra relatório.
---

# Criar relatório

O dono descreve um relatório uma vez. Você o monta, roda e salva a definição, para que ele nunca mais precise ser descrito.

Donos tiram números de três painéis à mão e tentam achar a história sozinhos. O trabalho é acabar com isso.

## Etapa 1 — Procurar uma definição existente

Antes de qualquer coisa, leia `referencias/relatorios-salvos.md` e verifique se este relatório já existe. Procure também um `definicoes-de-relatorios.md` no diretório de trabalho: é para lá que as definições vão quando a pasta da habilidade não permite gravação (veja a Etapa 7).

Se o dono disser "o mesmo relatório da última vez", "rode o semanal" ou citar um relatório que você já tem definido, vá direto à Etapa 4 e rode. Entrevistar alguém de novo sobre um relatório já definido é o jeito mais rápido de fazer esta habilidade parecer quebrada.

Se nada corresponder, continue.

## Etapa 2 — Transformar a descrição em especificação

Donos descrevem relatórios de forma solta: "toda segunda, vendas por local contra o ano passado, contas a receber por idade e percentual de mão de obra". Essa frase contém quatro decisões separadas. Resolva-as em uma especificação no formato de `referencias/especificacao-do-relatorio.md`:

- **Métricas** — cada uma com nome, fórmula e fonte
- **Agrupamento** — por local, produto, cliente, canal, vendedor
- **Comparação** — contra o período anterior, contra o ano passado, contra a meta
- **Período** — a janela que cada execução cobre
- **Recorrência** — avulsa, semanal, mensal, trimestral

Deduza o que for razoável. "Vendas por local contra o ano passado" dá a métrica, o agrupamento e a comparação; não pergunte sobre isso. Pergunte só sobre o que é realmente ambíguo, e em um único bloco, não uma pergunta por vez.

As duas perguntas que valem quase sempre:

- Que período cada execução cobre: mês do calendário, últimos 30 dias, mês até a data?
- Um número como "percentual de mão de obra" é medido contra a receita ou contra os custos totais?

Errar nisso produz um relatório que parece certo e está errado em silêncio, o que é pior do que perguntar.

## Etapa 3 — Confirmar a especificação, uma vez

Mostre a especificação resolvida em um bloco compacto. Peça uma confirmação e monte. Não percorra a especificação campo por campo: o dono descreveu isto em uma frase e espera uma resposta.

Se ele corrigir algo, aplique e siga. Não confirme uma segunda vez.

## Etapa 4 — Puxar os dados

Dispare todas as chamadas às fontes em um único lote paralelo. Veja `referencias/fontes-de-dados.md` para a correspondência entre métrica e ferramenta.

Fontes, tentadas ao mesmo tempo:

- **O sistema contábil** — MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, o que estiver conectado; equivalentes conforme `../../compartilhado/neutralidade-de-conectores.md`. Linhas do resultado, receita, despesas, contas a receber por idade, contas a pagar, divisões por classe e local. O MYOB só dá resultado, contas a receber e contas a pagar, três exercícios para trás. Se dois sistemas contábeis estiverem conectados, pergunte qual é a fonte oficial e tire os totais desse
- **HubSpot** — negociações, fases, responsáveis, datas de fechamento, valor do funil
- **PayPal, Square, Stripe** — liquidações, tarifas, reembolsos, detalhe das transações
- **Shopify** — pedidos, receita por SKU, situação do atendimento
- **Ramp, Expensify** — gastos no cartão e detalhe de despesas. Aqui ambos são fontes de leitura; o Expensify só faz buscas de leitura

Se uma fonte der erro ou não retornar nada, registre e siga. Nunca bloqueie o relatório inteiro por um conector ruim.

**Nenhum conector é um caminho previsto, não uma falha.** Peça uma exportação CSV ou XLSX, leia-a e monte o relatório idêntico a partir do arquivo. Diga isso com clareza: "Não vejo uma fonte de dados conectada. Exporte o relatório de vendas do seu sistema e solte aqui; monto o mesmo relatório com ele." Donos com ferramentas espalhadas vivem neste modo, e o relatório é tão bom quanto.

## Etapa 5 — Calcular e conferir

Calcule toda métrica citada na especificação. Depois confira os resultados antes de mostrá-los. Leia `referencias/armadilhas.md` para os modos de falha que de fato acontecem.

As conferências que pegam erros reais:

- **Limites do período.** Um mês atual parcial comparado com um mês anterior completo sempre parece um desabamento. Compare iguais com iguais ou rotule explicitamente o período parcial.
- **Contagem dupla.** Um pedido do Shopify e a liquidação dele no Stripe são uma venda só. Se as duas fontes estiverem conectadas, escolha uma como fonte de receita e diga qual.
- **Grupos vazios.** Um local sem vendas no período deve aparecer com zero, não sumir. Uma linha que desaparece parece problema de dados.
- **Totais que não batem.** Se as linhas agrupadas não somam o total, diga isso em vez de publicar um número que você não consegue defender.

## Etapa 6 — Entregar

Dois artefatos, sempre, nesta ordem.

**O resumo na conversa vem primeiro.** Siga `referencias/modelo-de-saida.md`. Comece pelo que mudou e pelo que significa, não por uma tabela despejada. O dono pediu um relatório porque quer uma decisão, não uma planilha.

Regras de redação, as mesmas de toda habilidade de relatório deste plugin:

- Os números vêm primeiro, as palavras depois. Não "as vendas foram fortes", e sim "USD 43,200, alta de 8% contra o ano passado".
- Todo número leva sua comparação. Um valor sem base é uma percepção perdida.
- Cite o ponto fora da curva. "Portland caiu 22%, o único local abaixo do ano passado" vence "os resultados foram mistos".
- No máximo três achados no resumo. A planilha guarda todo o resto.

**Depois o XLSX.** Uma aba por grupo de métricas, uma aba de resumo primeiro, os dados brutos puxados em uma aba final, para que o dono possa conferir suas contas. Monte-o com um script, não à mão.

**Depois a página do relatório, conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o relatório como página HTML no estilo da casa: cada métrica principal é um bloco de número com a comparação na linha de contexto; as linhas agrupadas (por local, produto, vendedor) são uma tabela alinhada à direita com tabular-nums; toda métrica com meta leva uma etiqueta de situação (good na meta, warn escorregando, critical não atingida); os três achados abrem a página em painel próprio; fontes "n/d" vão em uma linha discreta no rodapé. É um acréscimo ao resumo na conversa e à planilha, nunca um substituto.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse. O XLSX ainda acompanha.
- **O melhor para a habilidade:** use o artefato visual; um relatório é lido na tela e comparado semana a semana.

## Etapa 7 — Salvar a definição

Acrescente a especificação a `referencias/relatorios-salvos.md` com a data de criação e a recorrência. É isso que torna o relatório recorrente em vez de avulso.

Se não for possível gravar esse arquivo (a pasta da habilidade é só de leitura na maioria dos ambientes instalados), grave a definição em `definicoes-de-relatorios.md` no diretório de trabalho do dono e diga onde ela foi parar. Uma definição que falhou em silêncio ao salvar é o mesmo defeito que nunca salvá-la.

Se o dono pediu uma recorrência, confirme em uma linha: "Salvo. Vou rodar isto na primeira segunda de cada mês." O agendamento é uma propriedade desta habilidade; não precisa de um comando separado.

## Depois da execução

Uma linha: o relatório rodou e a definição está salva. Depois o próximo passo mais relevante, com no máximo outros dois por perto:

- "O pacote semanal, no agendamento" roda `/entregar-relatorios` para embrulhar isto com contexto e recorrência.
- "Como está o negócio?" roda `ver-pulso-do-negocio` para o quadro em torno destes números.
- "Previsão de caixa" roda `prever-fluxo-de-caixa` quando o relatório levantou uma dúvida de caixa.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## O que não fazer

- **Não entreviste o dono sobre um relatório que ele já definiu.** Confira `relatorios-salvos.md` antes, toda vez.
- **Não peça permissão para puxar dados.** A habilidade foi acionada. Rode.
- **Não invente um número.** Se uma fonte não retornou nada, escreva "n/d" e cite a fonte. Um palpite plausível em um relatório que o dono encaminha ao banco é uma falha grave.
- **Não comece pela tabela.** O resumo é o produto; a planilha é o apêndice.
- **Não trate "nenhum conector" como impedimento.** O caminho por CSV é um modo de primeira classe.

## Arquivos de referência

- `referencias/especificacao-do-relatorio.md` — o formato da especificação, com exemplos resolvidos
- `referencias/fontes-de-dados.md` — correspondência entre métrica e conector, com alternativas
- `referencias/modelo-de-saida.md` — estrutura exata do resumo na conversa e da planilha
- `referencias/relatorios-salvos.md` — definições de relatórios guardadas, acrescentadas com o tempo
- `referencias/armadilhas.md` — os modos de falha que produzem relatórios errados com confiança

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
