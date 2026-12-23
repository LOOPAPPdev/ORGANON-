# Exemplo: limpar uma negociação parada

Cenário resolvido do caminho de limpeza: o usuário pede à habilidade que audite uma negociação específica; a habilidade mostra o que achou e espera aprovação.

## Situação

- Negociação: "Acme Q2 Expansion" — fase "Proposal Sent", valor USD 18K, data de fechamento 15 de maio, próximo passo "enviar preços", `notes_last_updated` há 22 dias
- A negociação tem dois contatos associados: Sarah Lin e Ben Rivera
- Os últimos 14 dias de e-mail com Sarah incluem uma conversa de 18 de abr intitulada "Re: Acme pricing", em que Sarah confirmou os preços e disse "assinamos quando nossa revisão jurídica terminar, deve ser em meados de junho"
- Um evento da agenda em 20 de abr intitulado "Acme — legal review walkthrough" incluiu uma pessoa nova, `maria.chen@acme.com`, que não está no HubSpot nem na negociação
- Nenhum e-mail, reunião ou nota sugere que a negociação mudou de fase

## O usuário diz

> "Limpe a negociação Acme Q2 Expansion."

## Comportamento da habilidade

**Etapa 1 — Identificar a intenção.**
Caminho de limpeza, limitado a uma negociação citada.

**Etapa 2 — Reunir contexto.**
Puxa o registro da negociação. Puxa as conversas de e-mail dos últimos 14 dias que envolvem Sarah e Ben. Puxa os eventos da agenda da mesma janela.

**Etapa 3 — Identificar.**
Negociação citada explicitamente: nenhuma identificação necessária. Contatos em e-mails/reuniões recentes: Sarah (na negociação), Ben (na negociação), Maria Chen (fora da negociação, fora do HubSpot).

**Etapa 4 — Percorrer a lista de limpeza.**

A habilidade ainda NÃO grava nada. Produz esta lista de revisão:

> **Revisão de limpeza — Acme Q2 Expansion**
>
> **1. Data da última atividade.** A negociação mostra 22 dias. Atividade mais recente encontrada: e-mail de Sarah de 18 de abr ("Re: Acme pricing"), reunião de 20 de abr ("Acme — legal review walkthrough"). Nenhum dos dois está registrado no HubSpot.
> **→ Proposta:** Registrar o e-mail de 18 de abr e a reunião de 20 de abr como atividades desta negociação.
>
> **2. Campo do próximo passo.** Hoje "enviar preços". O e-mail de 18 de abr mostra que os preços foram enviados e confirmados por Sarah.
> **→ Proposta:** `hs_next_step`: "enviar preços" → "esperar a aprovação da revisão jurídica."
>
> **3. Fase da negociação.** Hoje "Proposal Sent". Nenhuma evidência de mudança de fase: Sarah disse que assinam *depois* da revisão jurídica. A fase é coerente com a realidade.
> **→ Só alerta — sem mudança.**
>
> **4. Data de fechamento.** Hoje 15 de maio. O e-mail de Sarah de 18 de abr diz "deve ser em meados de junho."
> **→ Proposta:** `closedate`: 15 de maio → 15 de junho.
>
> **5. Valor.** Hoje USD 18K. O e-mail de 18 de abr confirma 50 licenças a USD 360 = USD 18K. Nenhuma mudança necessária.
> **→ Sem ação.**
>
> **6. Contatos associados.** Maria Chen (`maria.chen@acme.com`) participou da reunião de revisão jurídica de 20 de abr. Não está na negociação nem no HubSpot.
> **→ Proposta:** Criar o contato e associá-lo à negociação.
>
> **7. Limpeza das notas.** Nenhuma nota conflitante encontrada nos últimos 90 dias.
> **→ Sem ação.**
>
> Aprova a gravação dos itens 1, 2, 4, 6? Ou diga quais.

**Etapa 5 — Ponto de aprovação.**
Espera o usuário. O usuário responde: *"Sim para todos, menos o 4 — deixe a data de fechamento como está, ela pode estar otimista."*

**Etapa 6 — Executar os itens aprovados.**
- Registra o e-mail de 18 de abr como atividade de e-mail
- Registra a reunião de 20 de abr como atividade de ligação, com os participantes Sarah, Ben e Maria (recém-criada)
- Atualiza `hs_next_step` para "esperar a aprovação da revisão jurídica"
- NÃO atualiza `closedate`
- Cria o contato Maria Chen e o associa à negociação

**Relatório.**

> Mudanças gravadas em Acme Q2 Expansion:
> - Registradas as atividades de e-mail de 18 de abr e de ligação de 20 de abr
> - Próximo passo atualizado para "esperar a aprovação da revisão jurídica"
> - Contato Maria Chen (maria.chen@acme.com) criado e incluído na negociação
> Data de fechamento sem mudança, conforme sua decisão.
> A fase da negociação foi sinalizada como coerente com a realidade — nenhuma mudança necessária.
> [HubSpot: Acme Q2 Expansion]

## O que este exemplo demonstra

- Toda verificação de campo de `../lista-de-limpeza.md` aplicada a uma negociação
- Apresentação lado a lado, atual → proposto, em toda mudança proposta
- Mudança de fase mantida corretamente só como alerta
- O usuário aprova itens de forma seletiva; a habilidade respeita a seleção exata
- Criação de contato incluída no mesmo ciclo de aprovação
