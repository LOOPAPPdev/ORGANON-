# Exemplo: registrar um e-mail em uma negociação existente (caminho ideal)

Um cenário resolvido do caminho do e-mail: o contato existe, a negociação é identificada sem ambiguidade, a atividade é registrada sem problemas.

## Situação

- O usuário está vendo uma conversa de e-mail com o assunto "Acme Q2 pricing follow-up"
- A conversa tem três mensagens entre o usuário e `sarah.lin@acme.com` nos últimos dois dias
- `sarah.lin@acme.com` é um contato existente no HubSpot
- Ela está associada a exatamente uma negociação aberta: "Acme Q2 Expansion" (proposta enviada, USD 18K, data de fechamento 15 de maio)

## O usuário diz

> "Inclua esta conversa na negociação."

## Comportamento da habilidade

**Etapa 1 — Identificar a intenção.**
Caminho do e-mail (o usuário disse "esta conversa").

**Etapa 2 — Reunir contexto.**
Lê a conversa. Assunto: "Acme Q2 pricing follow-up". Última mensagem (ontem, 4:12pm) de Sarah: *"Confirmado, 50 licenças a USD 360/licença funciona. Envio a SOW assinada na sexta."* Contato externo principal: `sarah.lin@acme.com`.

**Etapa 3 — Identificar contato + negociação.**
Procura `sarah.lin@acme.com` → o contato existe (Sarah Lin, Acme Corp). Encontra as negociações abertas associadas a ela: exatamente uma, "Acme Q2 Expansion". A correspondência não é ambígua.

**Etapa 4 — Executar.**
Grava uma atividade de e-mail em Acme Q2 Expansion:
- `hs_email_subject`: Acme Q2 pricing follow-up
- `hs_email_text`: "Sarah confirmou 50 licenças a USD 360/licença (USD 18K). SOW assinada chega na sexta."
- `hs_timestamp`: ontem, 4:12pm
- Contato associado: Sarah Lin
- Negociação associada: Acme Q2 Expansion

**Etapa 5 — Ponto de aprovação.**
O contato já existia, nenhum anúncio de criação necessário. A gravação da atividade acontece na hora: sem aprovação separada, porque o usuário pediu explicitamente.

**Etapa 6 — Relatar.**

> Atividade de e-mail registrada em Acme Q2 Expansion:
> *"Sarah confirmou 50 licenças a USD 360/licença (USD 18K). SOW assinada chega na sexta."*
> Com data e hora de ontem, 4:12pm. Nenhum contato criado — Sarah já estava na negociação.
> [HubSpot: Acme Q2 Expansion]

## O que faz deste o caminho ideal

- Uma única associação de negociação, sem ambiguidade: nenhuma correspondência aproximada necessária
- O contato já existia: nenhum fluxo de criação
- O assunto da conversa é descritivo: serve como está para o título da atividade
- O resumo foca nas decisões e nos números, não na transcrição da conversa inteira
