---
name: montar-lista-de-ligacoes
description: >
  Monta a lista de ligações de hoje. Roda priorizar-contatos para ordenar os 5 contatos
  que mais valem uma ligação, traz pontos de conversa do histórico de e-mails, reserva
  horários no calendário e redige mensagens de acompanhamento. Ative com "lista de
  ligações", "para quem ligo hoje", "os cinco principais para ligar hoje" ou "reserve
  tempo para ligações". O dono que quer contatos pontuados ou ordenados, sem reservas no
  calendário, vai direto para priorizar-contatos. Aceita argumentos opcionais de
  quantidade e data.
---

Rode a priorização de contatos. Percorra o funil, ordene por urgência e oportunidade, puxe o contexto de e-mail relevante e deixe o dono pronto para ligar.

Interprete os argumentos:
- `--n` (padrão: `5`) — número de contatos a mostrar (1–10)
- `--date` (padrão: hoje) — data para a qual montar a lista de ligações (`YYYY-MM-DD`)

## Etapa 1 — Leitura do funil (priorizar-contatos)

Rode o fluxo da habilidade `priorizar-contatos` para a busca e a pontuação. Ela é dona da lista de campos do HubSpot, do modelo de quatro dimensões, da busca de urgência no corpo das notas, da proteção contra pontuações iguais e da etapa de enriquecimento (com Apollo ou Clay conectado, a adequação da empresa para contatos sem empresa registrada; é cobrado por uso, então priorizar-contatos pergunta uma vez sobre o custo em créditos; repasse essa pergunta ao dono em vez de respondê-la). Não refaça nada disso aqui. Depois puxe as conversas de e-mail do Mail de cada contato que restou (últimos 3 e-mails por contato) para os pontos de conversa.

## Etapa 2 — Ordenar e escolher os N primeiros

Use a ordem de priorizar-contatos e escolha os `--n` primeiros: sempre exatamente `--n` quando houver essa quantidade de contatos, seja qual for o tamanho do funil. Em empates, prefira contatos com sinais recebidos sem resposta. Se priorizar-contatos informar pontuações iguais, apresente no lugar a ordem por fatos do CRM dela e diga isso.

Para cada contato escolhido, produza um cartão de ligação:

```
{Posição}. {Nome do contato} — {Empresa}
Negociação: {código da moeda} {valor} | Fase: {fase} | Último contato: {há X dias}
Sinal: {atividade mais recente}

PONTOS DE CONVERSA
• {ponto do contexto de e-mail/negociação}
• {ponto do contexto de e-mail/negociação}
• {pergunta aberta a fazer}

OBJETIVO DESTA LIGAÇÃO: {uma frase — avançar para a próxima fase / retomar / fechar}
```

## Etapa 3 — Reserva no calendário

Para cada contato da lista, ofereça reservar 20 minutos no calendário do dono na data desejada.

Mostre as reservas propostas:
```
{horário} — Ligar: {Nome do contato} ({Empresa})
```

Espere o dono confirmar quais ligações reservar antes de criar eventos no calendário.

## Etapa 4 — Redigir acompanhamentos

Para todo contato com um e-mail sem resposta há mais de 3 dias, redija um acompanhamento breve:
```
Assunto: Re: {assunto da conversa}

Oi, {primeiro nome},

{Uma frase que cita a conversa anterior}. {Uma frase com um próximo passo claro ou uma pergunta}.

{Despedida}
```

## Falhas de conector

Se o HubSpot estiver inacessível, pare e avise o dono: a pontuação de contatos exige dados do CRM. Se o Mail estiver inacessível, pule a busca de contexto de e-mail na Etapa 1 e os acompanhamentos da Etapa 4 e registre no resultado "E-mail não conectado: contexto de e-mail e acompanhamentos pulados"; a reserva no calendário da Etapa 3 ainda roda. Se o Google Calendar estiver inacessível, pule a reserva e registre isso. Se o conector de dados de contatos estiver inacessível ou o dono recusar o gasto do enriquecimento, a adequação da empresa fica igual para contatos sem empresa registrada; diga isso no resultado em vez de apresentar a ordem como baseada em adequação.

## Pontos de aprovação

- **Nunca envie e-mails automaticamente.** Apresente rascunhos só para aprovação do dono.
- **Nunca crie reservas no calendário sem confirmação do dono**: mostre antes a lista proposta.
- **Nunca atualize as fases das negociações no HubSpot automaticamente.**

## Saída

Apresente a lista de ligações em ordem, com os pontos de conversa. Depois mostre as reservas propostas e peça confirmação. Depois mostre os acompanhamentos redigidos e pergunte quais enviar.

Junto com o resumo na conversa, nunca no lugar dele, apresente a lista como um artefato de FOLHA DE LIGAÇÕES no estilo da casa (`../../compartilhado/estilo-do-artefato.md`): algo que o dono imprime e usa enquanto liga. Linhas próprias para impressão, uma por contato, cada uma com o objetivo da ligação e dois ou três pontos curtos de conversa, mais uma linha em branco para anotar o resultado. É uma folha de trabalho, não um painel: sem blocos de número, sem gráficos.

## Oferta de encerramento

Encerre com uma linha sobre o que foi montado e, depois, o próximo passo mais relevante com a frase-gatilho, em geral "escreva esta abordagem" (`escrever-abordagem`) para os contatos que pedem e-mail em vez de ligação. Até outros dois: "encha meu funil" (`/ampliar-funil-de-vendas`) ou "atualize o CRM" (`manter-crm`). No máximo três, e pule tudo que o dono recusou antes nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
