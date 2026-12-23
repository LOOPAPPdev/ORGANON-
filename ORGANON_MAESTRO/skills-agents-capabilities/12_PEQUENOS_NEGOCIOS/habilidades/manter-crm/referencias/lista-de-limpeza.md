# Lista de limpeza

Os campos que a habilidade `manter-crm` verifica na limpeza de uma negociação, mais a evidência necessária para sinalizar cada um. Roda quando o usuário diz "limpe o HubSpot", "limpe o Salesforce" ou "esta negociação está em dia?" sobre uma negociação específica.

Percorra todos os itens. Apresente o que achou como uma lista de revisão; grave só o que o usuário aprovar.

**Os nomes de campos abaixo são os do HubSpot.** No Salesforce, as mesmas verificações leem estes campos em `Opportunity`, pelo fluxo discover → describe → dispatch_readonly de `campos-do-salesforce.md`:

| Verificação | HubSpot | Salesforce |
|---|---|---|
| 1. Última atividade | `notes_last_updated` | `LastActivityDate` (nulo = nada jamais registrado) |
| 2. Próximo passo | `hs_next_step` | `NextStep` |
| 3. Fase | `dealstage` | `StageName` — só alerta, nunca gravado |
| 4. Data de fechamento | `closedate` | `CloseDate` |
| 5. Valor | `amount` | `Amount` — só alerta, nunca gravado |
| 6. Contatos associados | associações da negociação | subconsulta `OpportunityContactRoles`; uma pessoa ausente é criada como `Contact` (ou relatada como um `Lead` não convertido existente) antes de um papel ser proposto |
| 7. Notas | notas da negociação | registros `Task` e `Event` da oportunidade; uma nota de esclarecimento é uma nova `Task` com `Status` = Completed, nunca uma edição |

## 1. Data da última atividade

**Verificação:** o `notes_last_updated` da negociação é mais antigo do que a interação real mais recente (e-mail ou reunião) com os contatos associados?

**Evidência para sinalizar:** uma conversa de e-mail ou um evento da agenda nos últimos 14 dias com um dos contatos da negociação, mais novo do que `notes_last_updated`.

**Ação proposta:** ofereça registrar a atividade que falta. Não altere a negociação em si; registrar a atividade atualiza `notes_last_updated` automaticamente.

## 2. Campo do próximo passo (`hs_next_step`)

**Verificação:** o `hs_next_step` atual ainda reflete o que foi combinado no último e-mail ou reunião?

**Evidência para sinalizar:** o campo diz "enviar preços" e um e-mail posterior mostra que os preços foram enviados. Ou o campo está em branco e uma reunião recente definiu explicitamente uma próxima ação.

**Ação proposta:** proponha um novo valor (ou em branco, se o passo foi concluído). Mostre atual → proposto lado a lado.

## 3. Fase da negociação (`dealstage`)

**Verificação:** as interações recentes sugerem que a negociação mudou de fase, por exemplo, proposta enviada, contrato assinado, perdida para um concorrente?

**Evidência para sinalizar:** linguagem explícita em notas de e-mail/reunião, como "vamos seguir em frente", "assinamos", "ficamos com [concorrente]", ou uma mudança na cadência das reuniões.

**Ação proposta:** **Só alerta; nunca mude a fase automaticamente.** Mostre a evidência e deixe o usuário decidir.

## 4. Data de fechamento (`closedate`)

**Verificação:** o último e-mail/reunião citou um prazo revisado que conflita com o `closedate` atual?

**Evidência para sinalizar:** frases como "vai ficar para o Q3", "assinamos até o fim do mês" ou "adiado para o próximo trimestre".

**Ação proposta:** proponha uma data atualizada. Mostre atual → proposto.

## 5. Valor (`amount`)

**Verificação:** o último e-mail/reunião mencionou um tamanho de negociação diferente?

**Evidência para sinalizar:** preços revisados explícitos em um e-mail de preços, escopo ampliado em uma reunião ou escopo reduzido que o cliente aceitou.

**Ação proposta:** proponha um valor atualizado. Mostre atual → proposto.

## 6. Contatos associados

**Verificação:** há pessoas em e-mails ou reuniões recentes com os contatos da negociação que não estão, elas mesmas, associadas à negociação?

**Evidência para sinalizar:** alguém em cópia no e-mail ou participante de reunião cujo domínio corresponde ao de um contato da negociação, mas que não está na negociação.

**Ação proposta:** proponha incluir o(s) contato(s) que falta(m) na negociação. Crie antes o contato no CRM, se ainda não existir (Salesforce: um `Contact`, depois um `OpportunityContactRole`; os dois anunciados antes de gravar).

## 7. Limpeza das notas

**Verificação:** há notas ou atividades com mais de 90 dias que contradizem explicitamente o estado atual da negociação?

**Evidência para sinalizar:** uma nota que diz "cliente perdido" em uma negociação ainda em fase aberta, ou uma nota com um valor de contrato desatualizado.

**Ação proposta:** acrescente uma nova nota que esclareça o estado atual; **nunca edite nem apague** a nota antiga. Acrescente, não reescreva o histórico.

## Formato de saída

Apresente o que achou como uma lista numerada, cada item mostrando:
- O que foi sinalizado
- A evidência (assunto do e-mail + data, ou título da reunião + data)
- A ação proposta (ou "só alerta" para mudanças de fase)

Depois peça aprovação item por item ou em bloco. Grave só o que for aprovado.
