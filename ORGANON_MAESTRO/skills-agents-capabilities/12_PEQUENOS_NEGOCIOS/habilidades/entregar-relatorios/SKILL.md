---
name: entregar-relatorios
description: >
  Entrega o pacote de relatórios recorrentes do dono em um ritmo definido: roda a
  definição salva em criar-relatorio, acrescenta um retrato de ver-pulso-do-negocio para
  dar contexto aos números e entrega um resumo na conversa com a planilha. Definido uma
  vez, depois entregue no prazo sem novo pedido. Roda com qualquer fonte de dados
  conectada, ou só com um CSV ou XLSX enviado. Use quando o dono pedir o pacote de
  relatórios, os números da semana ou do mês, "mande o relatório de sempre", "rode meu
  pacote de relatórios", "configure para chegar toda segunda" ou "quero estes números com
  agendamento".
---

# Entregar relatórios

Encadeie duas habilidades para que os números recorrentes do dono cheguem sozinhos, com contexto suficiente para agir: `criar-relatorio` para o próprio pacote, `ver-pulso-do-negocio` para o quadro ao redor.

Os donos já têm na cabeça o relatório que querem. O que não têm é ele aparecer na segunda sem precisar correr atrás. Esse é todo o trabalho aqui.

## Etapa 1 — O pacote de relatórios (criar-relatorio)

Acione `criar-relatorio`. Ela é dona da especificação, da busca de dados, do cálculo e da planilha; não refaça nada disso aqui.

- **Entra:** a descrição do pacote feita pelo dono, ou o nome de um pacote salvo.
- **Sai:** um resumo na conversa, uma planilha XLSX e uma definição salva.

`criar-relatorio` verifica primeiro as definições salvas. Se o pacote já existe, roda de novo sem entrevistar o dono outra vez. Se não existe, monta a especificação e a confirma uma vez.

**Aprovação — confirmação da especificação.** Um pacote totalmente novo recebe uma confirmação do dono antes de rodar. Um pacote que já tem definição salva, não. Pedir de novo que alguém descreva um relatório definido no mês passado é o jeito mais rápido de fazer este comando parecer quebrado.

## Etapa 2 — O retrato de contexto (ver-pulso-do-negocio)

Depois que o pacote rodar, acione `ver-pulso-do-negocio` para o mesmo período.

- **Entra:** o período que o pacote cobriu.
- **Sai:** caixa, tendência de vendas, funil, lista de atenção e a única coisa que precisa de atenção.

O pulso é contexto, não um segundo relatório. Ele responde à pergunta que o pacote sempre levanta: os números mudaram, mas o negócio está bem?

**Sem aprovação aqui.** As duas etapas só leem. Nada é enviado, postado ou gravado em um sistema contábil, então não há nada para o dono aprovar entre elas.

## Etapa 3 — Entregar como uma só coisa

Uma mensagem, nesta ordem: o resumo do pacote, depois o pulso em duas ou três linhas, depois a planilha.

Ray Okonkwo, da Okonkwo Mechanical, recebe seu pacote de segunda (receita por equipe contra o ano passado, contas a receber por idade, mão de obra como percentual da receita) e, abaixo dele: caixa em USD 61,400, duas faturas com mais de 60 dias, uma van ainda parada. Ele lê os dois em noventa segundos e sabe como é a segunda.

Nunca envie duas entregas separadas. Um pacote e um pulso que chegam separados são duas coisas para ler; juntos, são um só resumo.

Apresente esse resumo como um artefato HTML no estilo de artefato da casa (`../../compartilhado/estilo-do-artefato.md`), como complemento do resumo na conversa e da planilha, nunca como substituto. As principais métricas do pacote são blocos de número, com as comparações como linhas de contexto; as linhas agrupadas do relatório são uma tabela com tabular-nums; o contexto do pulso fica em painel próprio abaixo, com etiquetas de situação nos itens da lista de atenção (warn ou critical); as fontes fora do ar são citadas em uma linha discreta no rodapé.

## Etapa 4 — Definir a recorrência, uma vez

**Ofereça o agendamento uma única vez, depois de uma execução que o dono achou útil.** Não antes: uma recorrência oferecida para um pacote que ninguém viu ainda é uma venda de assinatura.

Pergunte com clareza: "Quer isto toda segunda de manhã?" Com um sim, salve a recorrência junto da definição do relatório em `criar-relatorio` e confirme em uma linha: "Salvo. Isto roda toda segunda de manhã."

Depois cumpra. Toda execução agendada repete as Etapas 1 a 3 sem perguntas, sem nova confirmação e sem oferta de recorrência. Um relatório agendado que pergunta algo ao dono deixou de ser agendado.

Com um não, ou com silêncio, deixe de lado e nunca pergunte de novo.

Só em uma execução interativa, nunca em uma agendada, encerre com uma linha sobre o que foi entregue e depois o próximo passo mais relevante, com no máximo outros dois próximos:

- Se o pacote levantou uma dúvida de caixa: "previsão de caixa" roda `prever-fluxo-de-caixa`.
- Se o pulso apontou recebíveis vencidos: "quem me deve dinheiro" roda `cobrar-faturas`.
- Para mudar o que o pacote acompanha: "monte um relatório" roda `criar-relatorio`.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## Etapa 5 — Tratar uma execução com poucos dados sem interrompê-la

Uma execução agendada acontece com todos os conectores funcionando ou não. Se uma fonte está fora do ar, `criar-relatorio` marca a métrica como "n/d" e cita a fonte; o pacote sai mesmo assim.

**Nunca pule uma entrega agendada porque os dados estavam incompletos.** Um pacote com uma lacuna e uma nota é útil. Uma segunda-feira silenciosa parece defeito do plugin, e o dono deixa de esperar.

Se o dono não tem nenhum conector, o caminho por CSV é o pacote. Peça a exportação uma vez, rode o mesmo relatório a partir do arquivo e mantenha a recorrência.

## O que não fazer

- **Não entreviste o dono de novo sobre um pacote salvo.** Verifique primeiro a definição salva, em toda execução.
- **Não refaça aqui a lógica do relatório.** `criar-relatorio` é dona da especificação, do cálculo e da planilha.
- **Não recalcule os números do pulso.** `ver-pulso-do-negocio` é dona deles, para haver um só conjunto de números.
- **Não ofereça a recorrência duas vezes.** Uma vez, depois de uma execução útil, e nunca mais.
- **Não pergunte nada em uma execução agendada.** Agendado significa que chega sem o dono participar.
- **Não pule uma execução porque um conector falhou.** Entregue com a lacuna citada.
- **Não entregue o pacote e o pulso em duas mensagens.** Um resumo, uma leitura.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
