# Exemplo: registrar uma ligação com um contato ausente

Cenário resolvido do caminho da ligação: o evento da agenda tem três participantes, e um deles ainda não está no HubSpot.

## Situação

- O usuário acabou de terminar um Google Meet de 30 minutos intitulado "Acme — technical deep dive" às 10:00am
- Participantes no convite da agenda: o usuário, `sarah.lin@acme.com`, `ben.rivera@acme.com`
- Sarah Lin é um contato existente no HubSpot, na negociação "Acme Q2 Expansion"
- Ben Rivera NÃO está no HubSpot
- A negociação Acme Q2 Expansion é a única negociação aberta de Sarah

## O usuário diz

> "Registre esta ligação."

## Comportamento da habilidade

**Etapa 1 — Identificar a intenção.**
Caminho da ligação. Nenhum evento específico citado: recorre à reunião concluída mais recente das últimas 24 horas.

**Etapa 2 — Reunir contexto.**
Encontra o evento "Acme — technical deep dive" das 10:00am. Confirma com o usuário antes de prosseguir:

> *"Registrando a ligação 'Acme — technical deep dive' das 10:00am de hoje — correto?"*

O usuário confirma.

Lê os detalhes do evento: 30 minutos, participantes externos `sarah.lin@acme.com` e `ben.rivera@acme.com`. Sem descrição no evento.

**Etapa 3 — Identificar contato + negociação.**
- Procura `sarah.lin@acme.com` → existe (Sarah Lin, em Acme Q2 Expansion).
- Procura `ben.rivera@acme.com` → não existe.
- Anuncia a criação do contato:

> *"Ben Rivera (ben.rivera@acme.com) não está no HubSpot. Criando o contato e associando à negociação Acme Q2 Expansion."*

Cria o contato com `email`, `firstname: Ben`, `lastname: Rivera`, `company: Acme` (deduzida do domínio do e-mail). Associa à negociação.

Identificação da negociação: a única negociação aberta de Sarah é Acme Q2 Expansion; correspondência sem ambiguidade.

**Etapa 4 — Executar.**
Grava uma atividade de ligação em Acme Q2 Expansion:
- `hs_call_title`: Acme — technical deep dive
- `hs_call_body`: "Reunião realizada; notas a acrescentar." (Sem descrição no evento da agenda; o texto provisório é mostrado ao usuário para que saiba que deve acrescentar detalhes.)
- `hs_call_duration`: 30 min
- `hs_timestamp`: 10:00am de hoje
- Contatos associados: Sarah Lin, Ben Rivera
- Negociação associada: Acme Q2 Expansion

**Etapa 5 — Ponto de aprovação.**
A criação do contato foi anunciada antes da gravação. A gravação da atividade é feita na hora, conforme o pedido explícito do usuário, "registre esta ligação".

**Etapa 6 — Relatar.**

> Atividade de ligação registrada em Acme Q2 Expansion:
> *"Acme — technical deep dive" (30 min, 10:00am)*
> Novo contato criado: Ben Rivera (ben.rivera@acme.com) — associado à negociação.
> O corpo da ligação é provisório — acrescente suas notas se as quiser na linha do tempo da negociação.
> [HubSpot: Acme Q2 Expansion]

## O que este exemplo demonstra

- Recurso à reunião mais recente quando o usuário não especifica um evento
- Confirmação antes de agir sobre contexto deduzido
- Criação de contato com a empresa deduzida do domínio do e-mail
- Corpo provisório com aviso ao usuário quando não existem notas da reunião
- Associação de vários contatos (existente + recém-criado) à mesma atividade
