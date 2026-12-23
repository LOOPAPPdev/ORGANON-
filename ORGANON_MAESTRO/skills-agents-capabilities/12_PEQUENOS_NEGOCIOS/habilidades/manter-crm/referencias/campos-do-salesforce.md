# Objetos, campos e tipos de atividade do Salesforce

Os objetos e campos do Salesforce que a habilidade `manter-crm` lê e grava,
e como ela os alcança. Só os campos listados aqui estão no escopo; todo o
resto da organização é deixado em paz.

**Origem destes nomes.** Nomes de API dos objetos padrão, mais o contrato de ferramentas do Headless 360
que o Salesforce publicou. Qualquer nome de operação que `discover` devolver é
a verdade acima deste arquivo.

---

## Como o conector funciona

O Salesforce é alcançado pelo servidor Headless 360, que o dono adiciona
como conector personalizado (ele tem um endereço por organização e um cliente OAuth próprio, por isso
não está no manifesto do plugin). Ele expõe quatro ferramentas, e toda etapa desta
habilidade é o mesmo fluxo em três tempos:

1. `discover` — diga em palavras simples o que precisa ("achar um contato pelo e-mail",
   "oportunidades abertas sem atividade recente", "registrar uma ligação concluída").
   Devolve operações em ordem de relevância.
2. `describe` — a que você escolher. Leia os parâmetros e qualquer sequência de etapas
   antes de chamar. Nunca pule isto: os nomes dos parâmetros são os da operação,
   não os deste arquivo.
3. `dispatch_readonly` para qualquer leitura; `dispatch` só para a única gravação que o
   dono aprovou. `dispatch` roda como o usuário conectado, com o acesso
   desse usuário, e não existe operação de exclusão, o que corresponde ao primeiro
   ponto de aprovação desta habilidade.

As notas sobre formatos estão em `../../../compartilhado/formatos-de-chamada.md`.

---

## Contatos — gravação (`Contact`)

| Campo | Uso |
|---|---|
| `Email` | Identificador principal para busca e eliminação de duplicatas. Sempre preenchido na criação. |
| `FirstName` | Da assinatura do e-mail ou do convite da agenda, se disponível. |
| `LastName` | Exigido pelo Salesforce. Da assinatura ou do convite; se desconhecido, pergunte antes de criar; não invente um. |
| `AccountId` | Preenchido só quando a empresa é inequívoca (uma Account existente que corresponde ao domínio do e-mail). Senão, deixe em branco e diga isso. |

Não grave nenhum outro campo de contato. `OwnerId`, `LeadSource` e todo campo
personalizado são administrados pelo usuário.

## Contatos — leitura (para busca)

| Campo | Uso |
|---|---|
| `Email` | Chave de busca. A correspondência de e-mail do Salesforce não distingue maiúsculas. |
| `FirstName` · `LastName` · `Account.Name` | Mostrados ao dono ao resolver ambiguidades. |
| `Id` | O `WhoId` de toda atividade registrada para esta pessoa. |

Uma pessoa pode existir como `Lead` em vez de `Contact` (não convertida). Procure
nos dois pelo e-mail, com `IsConverted = false` do lado do Lead: a linha de um lead convertido
persiste e, sem isso, corresponderia ao lado do Contact em que se transformou. Uma correspondência
em um `Lead` não convertido é relatada como lead, e a atividade é
registrada com `WhoId` = o `Id` do lead **e sem `WhatId`**: o Salesforce
rejeita uma atividade que cita um Lead e uma Opportunity juntos. Diga que a
negociação está sem definição e que ela é associada quando o lead for convertido.

## Oportunidades — leitura (todos os caminhos de limpeza e identificação)

| Campo | Uso |
|---|---|
| `Name` | Mostrado ao dono; correspondência aproximada com o assunto do e-mail ou o título da reunião |
| `StageName` | Só leitura na limpeza: sinalize divergências, nunca mude |
| `Amount` | Lido na limpeza; sinalize se um e-mail ou uma reunião recente indicar mudança |
| `CloseDate` | Lido na limpeza; sinalize se estiver no passado em uma oportunidade aberta |
| `NextStep` | Leia e proponha atualizações na limpeza |
| `OwnerId` → `Owner.Name` | Mostrado ao dono; nunca alterado |
| `IsClosed` | Filtro do funil aberto |
| `LastActivityDate` | Detecção de negociações paradas. Definido por Tasks e Events concluídos; **nulo em um registro sem nenhuma atividade registrada**: trate nulo como a negociação mais quieta, não como "sem dados" |
| `OpportunityContactRoles` (subconsulta) | Se os participantes do e-mail ou da reunião estão na oportunidade. Um objeto filho, não uma coluna: `SELECT Id, (SELECT ContactId, Role FROM OpportunityContactRoles) FROM Opportunity WHERE Id = ...` |

## Oportunidades — gravação (só no caminho de limpeza, com aprovação)

| Campo | Regra |
|---|---|
| `NextStep` | Proposto a partir do próximo passo extraído; gravado só com aprovação |
| `CloseDate` | Proposto quando a evidência cita uma data; gravado só com aprovação |
| `StageName`, `Amount` | **Nunca gravados por esta habilidade.** Sinalize e deixe para ele; a fase alimenta a previsão que o dono informa a outras pessoas |

Nunca crie uma Opportunity sem pedido. Nunca feche uma.

## Atividades — gravação

| Atividade | Objeto | Campos |
|---|---|---|
| Ligação | `Task` | `Subject`, `Description` (o resumo, nunca a transcrição), `ActivityDate` (a data real), `Status` = Completed, `TaskSubtype` = Call, `WhoId` (contato ou lead), `WhatId` (oportunidade) |
| E-mail | `Task` | Os mesmos, `TaskSubtype` = Email |
| Reunião | `Event` | `Subject`, `Description`, `StartDateTime` e `EndDateTime` (os horários reais), `WhoId`, `WhatId` |

`WhoId` recebe o `Id` de um Contact ou Lead; `WhatId` recebe o `Id` de uma Opportunity ou
Account. Qualquer um pode vir sozinho: uma atividade só da negociação (`WhatId` preenchido, sem `WhoId`) é
válida, e uma só do contato também. A única restrição é que um
`WhoId` de Lead exige `WhatId` vazio. Uma atividade sem nenhum dos dois fica órfã e
invisível a partir da negociação; se a negociação não puder ser identificada, registre no
contato e diga que a negociação está sem definição.

## Regras de associação

- Um contato entra em uma oportunidade por `OpportunityContactRole`; proponha
  incluir um participante que está no e-mail ou na reunião, mas não na
  oportunidade; nunca inclua em silêncio.
- A empresa de um contato é `AccountId`. Se o domínio do e-mail corresponder exatamente a uma
  Account, proponha-a; se não corresponder a nenhuma ou a várias, deixe em branco e diga
  isso.

---

## O que o caminho do Salesforce não consegue fazer aqui

- **Excluir.** Não existe operação; a habilidade nunca quis uma.
- **Junções arbitrárias em uma só leitura.** SOQL cobre buscas no registro pai (contato →
  conta, oportunidade → conta) e um nível de subconsulta de filhos (os papéis de contato
  de uma oportunidade); qualquer coisa mais ampla são duas leituras, e o relatório
  diz isso.
- **Contornar o acesso do próprio usuário.** `dispatch` roda como o dono conectado.
  Um campo que ele não pode editar no Salesforce também não pode ser editado daqui,
  e o erro é relatado como isso, não como falha do plugin.
