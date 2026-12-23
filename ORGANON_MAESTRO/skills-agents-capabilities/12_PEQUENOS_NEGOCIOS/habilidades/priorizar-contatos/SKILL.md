---
name: priorizar-contatos
version: 0.1.1
description: >
  Pontua os contatos recebidos no HubSpot por sinais de engajamento, adequação da empresa
  e marcas de urgência, ordena os que valem uma ligação hoje com pontos de conversa,
  redige os acompanhamentos e propõe horários no calendário para o dono reservar. Use
  quando o dono pedir para priorizar, pontuar ou ordenar contatos, perguntar "para quem
  ligo primeiro" ou perguntar sobre o funil. O pedido que quer os contatos ordenados em
  uma lista de ligações, com horário reservado no calendário, vai para
  /montar-lista-de-ligacoes, que roda esta habilidade primeiro e depois reserva o horário.
---

# Priorizar contatos

## Começo rápido

Puxe os contatos recebidos no HubSpot, pontue-os e mostre uma lista de ligações em ordem, com pontos de conversa. Redige acompanhamentos e propõe horários no calendário; nunca envia nem reserva sem aprovação do dono.

```
Usuário: "priorize meus contatos"
→ Puxar contatos: fase de ciclo de vida Lead ou MQL, status ≠ Unqualified
→ Pontuar cada um em engajamento, adequação da empresa, urgência, recência
→ Retornar lista em ordem (tamanho se adapta ao volume) com pontos de conversa
→ Oferecer redigir acompanhamentos e propor horários no calendário
```

## Fluxo de trabalho

1. **Puxe os contatos do HubSpot.** Busque contatos com `lifecyclestage` = `Lead` ou `MQL` e `hs_lead_status` ≠ `Unqualified`. Use a lista de campos em [referencias/pontuacao-no-hubspot.md](referencias/pontuacao-no-hubspot.md). Se o HubSpot não estiver disponível (não instalado, não conectado ou com erro), não pare. Diga isso com clareza e rode o caminho "Sem HubSpot?" no fim deste arquivo: peça uma exportação CSV ou uma lista aproximada colada e pontue isso.
   - **Checagem de portal vazio.** Se a busca não retornar nenhum contato em nenhuma fase do ciclo de vida, o portal está vazio, não filtrado errado. Diga isso em uma linha, ofereça a configuração do próprio HubSpot (`manage_onboarding`, ação `SET_GOAL`) ou o caminho "Sem HubSpot?" e não diagnostique fases de ciclo de vida em um portal sem nada dentro. A contagem é o teste: `get_user_details` retorna uma marcação `onboarded`, mas um portal pode informar `onboarded: false` e ter centenas de contatos, então a marcação sozinha nunca decide isso.

2. **Esclareça se o gatilho for ambíguo.** Se o usuário disse só "funil", sem mais detalhe, pergunte: *"Um panorama rápido do funil (fases das negociações + valor total) ou uma lista de ligações priorizada?"* e siga conforme a resposta. Não pontue contatos com um simples "funil".

3. **Pontue cada contato.** Aplique o modelo de quatro dimensões de [referencias/pontuacao-no-hubspot.md](referencias/pontuacao-no-hubspot.md):
   - **Engajamento** — respostas de e-mail, aberturas, visitas ao site no HubSpot (só últimos 30 dias)
   - **Adequação da empresa** — setor e número de funcionários contra o perfil de cliente ideal do dono (padrão: qualquer setor, 1–50 funcionários). Leia isso na empresa associada ao contato, não no registro do contato; veja a referência de pontuação. Quando os contatos não têm empresa associada e um conector de dados de contatos (Apollo ou Clay) está conectado, a etapa de enriquecimento da referência de pontuação preenche setor e porte pelo domínio do e-mail. Ela é cobrada por uso: diga quantas linhas enriqueceria e quanto isso custa em créditos, e rode só com o sim do dono para esta execução. Nada enriquecido é gravado de volta no CRM daqui.
   - **Urgência** — idade do contato, tempo na fase, notas que contenham "urgente / o quanto antes / prazo / orçamento aprovado" (em inglês: "urgent / ASAP / deadline / budget approved"). A checagem de palavras exige buscar de fato o corpo das notas pela associação contato → notas; siga a seção "Buscar o corpo das notas" da referência de pontuação. A contagem de notas sozinha não consegue acioná-la.
   - **Penalidade por recência** — subtraia pontos se a última atividade foi há <24 horas (já contatado hoje)

   **Depois verifique se as pontuações realmente se separaram.** Se a maior e a menor pontuação composta diferirem em menos de 10 pontos, o CRM não tem sinal para ordenar. Não apresente a ordem como classificação: rode o caminho de pontuações iguais da referência de pontuação, diga com clareza que os sinais estão vazios e ordene por fatos do CRM. Uma classificação falsa manda o dono ligar para a pessoa errada.

4. **Monte a lista em ordem.** Ordene por pontuação composta decrescente. Adapte o tamanho da lista ao volume:
   - ≤10 contatos → mostre todos
   - 11–30 contatos → mostre os 5 primeiros
   - >30 contatos → mostre os 8 primeiros

   Para cada contato: nome, empresa, pontuação, ponto de conversa em um parágrafo, resumo da última atividade. Se todos os sinais de engajamento tiverem >30 dias, aponte: *"Os sinais de engajamento são antigos; aborde como contato frio."*

5. **Ofereça rascunhos de acompanhamento.** Pergunte: *"Redijo acompanhamentos para algum destes?"* Se sim, escreva um e-mail por contato escolhido, na voz do dono conforme [o perfil de voz compartilhado](../../compartilhado/perfil-de-voz.md). Se esse arquivo ainda não tiver um perfil, siga a instrução "Quando não há amostra" dele: peça três e-mails de que o dono gostou; se ele recusar, redija de forma simples e neutra e diga que os rascunhos estão sem voz própria. Nunca invente uma personalidade. Mostre os rascunhos; não envie. Se o Mail estiver indisponível, entregue os rascunhos na conversa como assunto mais corpo, para o dono colar; é um resultado completo.

6. **Apresente o quadro de triagem como artefato.** Depois da resposta curta na conversa, nunca no lugar dela, monte uma página HTML no estilo de artefato da casa (`../../compartilhado/estilo-do-artefato.md`): uma tabela em ordem com a pontuação composta de cada contato em fonte monoespaçada, uma etiqueta de urgência por linha (good / warn / critical) e uma linha de pontos de conversa sob cada contato. Se o caminho de pontuações iguais foi acionado, diga isso na página e deixe as cores das etiquetas neutras.

7. **Ofereça horários no calendário.** Pergunte: *"Proponho horários de ligação para algum destes?"* Se sim, procure no Calendar janelas livres de 30 minutos nos próximos dois dias úteis (evite horários com eventos existentes a ±15 min). Proponha duas opções por contato. Nunca crie eventos no calendário sem aprovação explícita do dono. Se o Calendar estiver indisponível, peça ao dono duas ou três janelas que possa oferecer e use-as em vez de inventar horários.

## Pontos de aprovação

- **Nunca envie um e-mail.** Só rascunho; o dono envia da caixa de e-mail dele.
- **Nunca crie eventos no calendário até o usuário aprovar.**
- **Nunca mude a fase do ciclo de vida nem marque um contato como Unqualified** sem pedido explícito do dono.
- **Nunca inclua contatos nas fases `Customer` ou `Evangelist`** na lista.
- **Se nenhum contato corresponder ao filtro**, explique o motivo e ofereça verificar quais fases do ciclo de vida estão em uso; não fabrique uma lista.

## Referência

- [referencias/pontuacao-no-hubspot.md](referencias/pontuacao-no-hubspot.md) — nomes de campos do HubSpot, pesos da pontuação, padrões do perfil de cliente ideal
- [referencias/armadilhas.md](referencias/armadilhas.md) — casos-limite: dados antigos, zero contatos, ambiguidade de "funil", clientes misturados
- [referencias/exemplos/exemplo-de-triagem.md](referencias/exemplos/exemplo-de-triagem.md) — saída resolvida para uma lista de 7 contatos, com rascunho e proposta de horário

## Oferta de encerramento

Termine com uma linha sobre o que a triagem produziu e depois o próximo passo mais relevante com a frase-gatilho, em geral "lista de ligações" (`/montar-lista-de-ligacoes`), para acrescentar reservas no calendário em torno da ordem. Até outros dois quando couberem: "escreva esta abordagem" (`escrever-abordagem`) ou "atualize o CRM" (`manter-crm`). Nunca mais de três, e nunca ofereça de novo algo que o dono já recusou nesta sessão.

## Sem HubSpot?

Cole ou envie a lista de contatos: uma exportação CSV ou até uma lista aproximada funciona. A pontuação e os pontos de conversa rodam do mesmo jeito; a lista de ligações em ordem volta na conversa mais um arquivo, em vez de ser gravada no CRM.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
