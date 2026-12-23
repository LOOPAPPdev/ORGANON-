# Um CRM oficial

A mesma regra que vale para o sistema contábil, aplicada ao CRM: **um negócio tem um
CRM, e as habilidades leem esse, não dois misturados.** HubSpot, Monday.com,
Salesforce e Zoho CRM são equivalentes (`neutralidade-de-conectores.md`); o que estiver conectado é
o CRM oficial. Se houver dois conectados, o dono nomeia um (múltipla escolha da
Etapa 5 do roteador), a habilidade diz qual é e lê só esse para
a lista de contatos e os totais do funil. Dois CRMs misturados produzem contatos
duplicados, funil contado em dobro e uma lista de ligações com a mesma pessoa
duas vezes.

**Confirme a organização antes que qualquer registro entre em uma resposta.** O
`getOrganization` do Zoho retorna o nome da empresa; se ele não corresponder ao negócio
para o qual você trabalha, pare e diga isso, em vez de relatar o funil de outra
empresa.

**Um aviso de autenticação não é uma queda.** Teste com uma leitura simples antes de
declarar um CRM indisponível e recorrer ao CSV.

---

## Correspondência de campos — HubSpot, Salesforce, Zoho CRM

Estes três modelam contatos potenciais de formas diferentes, e a diferença importa mais do que os
nomes dos campos. O Monday.com não tem objeto de contato potencial; o formato de quadro como CRM está no
corpo da habilidade manter-crm. Os nomes do Salesforce são os nomes padrão de objeto e campo da API;
eles são alcançados pelas quatro ferramentas do Headless 360 (`discover`, `describe`,
`dispatch_readonly`, `dispatch`), nunca como ferramentas próprias — veja
`formatos-de-chamada.md`.

| O que a habilidade precisa | HubSpot | Salesforce | Zoho CRM |
|---|---|---|---|
| A lista de contatos potenciais | Contatos filtrados por `lifecyclestage` = `Lead`/`MQL` | **O objeto `Lead`** com `IsConverted = false` — a linha de um contato convertido permanece e deve ser excluída | **O módulo `Leads`** — um módulo separado, não uma fase de um contato |
| Situação do contato | `hs_lead_status` (exclua `Unqualified`) | `Status` (exclua os valores de não qualificado da organização; a lista de opções vem de uma operação de descrição de objeto achada com `discover`, descrita e depois executada com `dispatch_readonly` — o próprio `describe` descreve operações, não objetos) | `Lead_Status` (exclua `Not Qualified` / `Junk Lead`) |
| Empresa | Um **registro de empresa associado** — um segundo salto | `Company`, um campo simples no contato potencial; em um contato, `AccountId` → `Account.Name` | **`Company`, um campo simples no próprio contato potencial** — sem salto |
| De onde veio | `hs_analytics_source` | `LeadSource` | `Lead_Source` |
| Último contato | `notes_last_contacted` | `LastActivityDate` — definido por Tasks e Events concluídos, nulo em um registro onde nada foi anotado | `Last_Activity_Time` — **preenchido em Deals, muitas vezes nulo em Leads** (veja abaixo) |
| Criação | `createdate` | `CreatedDate` | `Created_Time` |
| Negociações | Deals: `dealname`, `dealstage`, `amount`, `closedate` | `Opportunity`: `Name`, `StageName`, `Amount`, `CloseDate`, `NextStep`, `IsClosed` | Deals: `Deal_Name`, `Stage`, `Amount`, `Closing_Date` |
| Empresa da negociação | empresa associada | `AccountId` → `Account.Name` | `Account_Name` (um campo de referência — leia `.name`) |
| Registro de atividade | nota na linha do tempo do contato | uma `Task` (ligação, e-mail) ou um `Event` (reunião) com `WhoId` = o contato e `WhatId` = a oportunidade | um registro em `Calls` / `Tasks`, ou uma Note |
| Busca por texto livre | `search_crm_objects` | `discover` "search records", `describe` nela e depois `dispatch_readonly`; SOQL pela operação de consulta, nos mesmos três passos, para algo seletivo | `searchRecords`, ou `executeCOQLQuery` para algo seletivo |

### A diferença estrutural que vale conhecer

**No Zoho, um contato potencial traz o nome da própria empresa.** O HubSpot precisa do registro de
empresa associado ao contato para pontuar a adequação da empresa e, quando essa associação
falta, essa dimensão fica com pontuação igual para todos, em silêncio. O campo simples
`Company` do Zoho permite ler a adequação direto no contato. Onde
o Zoho é o CRM oficial, a adequação da empresa é *mais* confiável, não menos.

### Duas coisas que podem vir nulas ou idênticas

As duas deixam uma dimensão com pontuação igual para todos se você
confiar no campo:

- **`Last_Activity_Time` pode ser nulo em todos os contatos abertos** e estar preenchido em
  todas as negociações. Quando isso ocorre, as dimensões de recência e engajamento não têm
  o que ordenar e as pontuações se achatam: a mesma falha que o
  HubSpot teve por outro caminho. Diga que os sinais estão vazios, em vez de
  apresentar a ordem como classificação, e apoie-se na conferência com a caixa de e-mail.
- **Todos os contatos abertos podem ter o mesmo `Created_Time`, até o segundo** — a marca de uma
  importação em massa, não doze contatos que chegaram juntos. A idade do contato calculada com isso
  não tem sentido. É a mesma armadilha do `createdate` do HubSpot e do
  `createdAt` do Shopify: **a data em que um registro foi importado não é a data em que a
  relação começou.** Verifique se as datas são suspeitamente
  idênticas antes de pontuar qualquer coisa por idade.

### COQL precisa de uma cláusula WHERE

`select Deal_Name, Amount from Deals limit 12` falha com
`SYNTAX_ERROR: missing clause`. Toda consulta COQL precisa de um `where`, então dê a ela um
permissivo (`where Amount > 0`, `where Lead_Status != 'Not Qualified'`)
em vez de supor que a consulta está malformada.

### Contatos convertidos

O Zoho converte um contato potencial em Contact + Account + Deal, e o original sai da
lista aberta. Passe `converted=false` (o padrão) ao puxar uma lista de trabalho,
ou um cliente já ganho reaparece como alguém para ligar.

### O que o Zoho não substitui

O Zoho CRM guarda contatos, contatos potenciais, negociações e atividades. Ele **não** substitui
um conector de e-mail, um calendário ou uma fonte de receita. Uma habilidade que precisa de
contexto de e-mail ou de horários livres ainda precisa do Gmail e do Calendar, seja qual for
o CRM por trás.
