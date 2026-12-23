# Pontuação no HubSpot — priorizar-contatos

Nomes de campos, pesos da pontuação e padrões do perfil de cliente ideal.

---

## Campos a puxar

| Campo do HubSpot | Usado para |
|---|---|
| `firstname`, `lastname` | Exibição |
| `company` | Exibição. Em geral vazio; prefira o `name` da empresa associada, abaixo. |
| `email` | Destinatário do rascunho de acompanhamento |
| `lifecyclestage` | Filtro (manter Lead, MQL) |
| `hs_lead_status` | Filtro (excluir Unqualified) + desempate |
| `jobtitle` | Desempate por autoridade |
| `hs_buying_role` | Desempate por autoridade |
| `num_associated_deals` | Desempate: um contato com funil associado fica acima de um sem |
| `hs_is_unworked` | Desempate: `true` significa que ninguém tocou nele ainda |
| `createdate` | Urgência: idade do contato |
| `notes_last_updated` | Penalidade por recência. O HubSpot rotula isto como "Last Activity Date". Não existe `hs_last_activity_date` no objeto de contato; não o procure. |
| `num_notes` | Pré-filtro para a busca do corpo das notas abaixo; a contagem sozinha não consegue acionar o sinal de palavras |
| `hs_sales_email_last_replied` | Engajamento: sinal de resposta |
| `hs_email_open` | Engajamento: contagem de aberturas (use só se dentro de 30 dias) |
| `hs_analytics_last_visit_timestamp` | Engajamento: visita ao site |
| `num_contacted_notes` | Engajamento: volume de abordagem |

### Os campos de adequação ficam no registro da EMPRESA, não no contato

`industry` e `numemployees` existem no objeto de contato, mas quase nunca estão
preenchidos. As cópias preenchidas ficam na empresa associada ao contato.
Puxe estas no lugar:

| Campo da EMPRESA | Usado para |
|---|---|
| `name` | Exibição: o nome real da empresa |
| `industry` | Adequação da empresa |
| `numberofemployees` | Adequação da empresa: número exato de pessoas |
| `hs_employee_range` | Adequação da empresa: alternativa quando `numberofemployees` está vazio |

Busque a empresa associada de cada contato e leia a adequação nela. Só recorra a
`industry` / `numemployees` do contato se não houver nenhuma empresa
associada.

### A etapa de enriquecimento: quando não há empresa associada

Quando nenhum contato de um portal tem empresa
associada, a adequação pontua 5 em todos e a dimensão
não contribui com nada. Com um conector de dados de contatos conectado (Apollo ou Clay,
equivalentes conforme `../../../compartilhado/neutralidade-de-conectores.md`), preencha a lacuna pelo
domínio do e-mail do contato em vez de pontuar igual:

1. Reúna os contatos sem empresa associada e com domínio de e-mail comercial
   (pule gmail, outlook, yahoo, icloud e semelhantes: não há o que enriquecer).
2. **Diga a quantidade e pergunte uma vez.** O enriquecimento é cobrado por uso: cada linha gasta
   créditos. *"32 contatos não têm empresa registrada. Enriquecê-los pelo
   domínio do e-mail custa cerca de 32 créditos no Clay. Posso seguir?"* Rode só com um
   sim para esta execução; um não significa que a escala de pontuações iguais abaixo vale para essas linhas.
3. Enriqueça por domínio:
   - **Clay:** `find-and-enrich-company` por domínio, lendo setor e
     número de funcionários nos dados da empresa retornados. Agrupe com
     `find-and-enrich-list-of-contacts` quando o conector oferecer isso para o
     conjunto todo.
   - **Apollo:** `apollo_organizations_enrich` por domínio, lendo
     `industry` e `estimated_num_employees`.
4. Pontue a adequação com os valores enriquecidos usando a mesma tabela de uma
   empresa associada. Marque essas linhas como "adequação por enriquecimento" nas ressalvas.
5. **Nunca grave os campos enriquecidos de volta no CRM a partir desta habilidade.**
   Ofereça depois uma execução de limpeza de `manter-crm`, com o ponto de aprovação de gravação
   dela, se o dono quiser criar os registros de empresa.

Sem um conector de dados de contatos, ou com um não, vale a escala de pontuações iguais.

### Buscar o corpo das notas para a varredura de urgência

As palavras de urgência ficam no *corpo* das notas, e corpos de notas são atividades:
nunca chegam com a busca das propriedades do contato. `num_notes` só diz que uma nota
existe; o sinal de +15 por palavra não dispara a menos que os corpos sejam realmente lidos.

Como fazer sem sobrecarregar a API:

1. Pontue primeiro todos os contatos *sem* o sinal de palavras das notas (pontuação provisória).
2. Busque as notas associadas só dos ~25 primeiros contatos pela pontuação provisória, ou
   de todo contato com `num_notes` > 0 quando menos de 25 tiverem notas.
3. Puxe pela associação contato → notas e leia o corpo da nota
   (`hs_note_body`). Uma página de notas por contato, das mais recentes às mais antigas, basta.
4. Procure nos corpos as palavras de urgência e recalcule com os +15 onde houver
   uma. Diga nas ressalvas quando havia notas não buscadas
   (além do limite), em vez de afirmar que não continham nada.

---

## Modelo de pontuação (composta de 0 a 100)

Quatro dimensões, cada uma de 0 a 25. Some para obter a composta.

### Engajamento (0–25)
Conte só sinais dos últimos 30 dias. Sinais mais antigos valem 0.

| Sinal | Pontos |
|---|---|
| Resposta de e-mail nos últimos 14 dias | +15 |
| Abertura de e-mail nos últimos 7 dias (sem resposta) | +8 |
| Visita ao site nos últimos 7 dias | +5 |
| >3 tentativas de abordagem, sem resposta | −5 |

### Adequação da empresa (0–25)
Perfil padrão se o dono não informou um: qualquer setor, 1–50 funcionários.

| Correspondência | Pontos |
|---|---|
| Setor + porte correspondem ao perfil | 25 |
| Porte corresponde, setor desconhecido | 15 |
| Setor corresponde, porte desconhecido | 12 |
| Nenhum corresponde ou ambos desconhecidos | 5 |

### Urgência (0–25)

| Sinal | Pontos |
|---|---|
| A nota contém "urgente", "o quanto antes", "prazo", "orçamento aprovado" (em inglês: "urgent," "ASAP," "deadline," "budget approved"); exige a busca do corpo das notas acima; `num_notes` sozinho não consegue acionar isto | +15 |
| Idade do contato de 7–21 dias (janela ideal de acompanhamento) | +10 |
| Idade do contato <7 dias | +5 |
| Idade do contato >60 dias | −5 |

### Penalidade por recência (subtraída da composta)

| Última atividade | Subtraia |
|---|---|
| Há <24 horas | −25 |
| Há 1–3 dias | −10 |
| Há 4–7 dias | −5 |
| Há >7 dias | 0 |

---

## Perfil personalizado (na execução)

Se o dono informar um perfil de cliente ideal durante a execução ("foque em SaaS, 10–100 funcionários"), aplique-o só naquela sessão.

---

## Quando as pontuações saem iguais

Um CRM sem engajamento registrado pontua todos os contatos igual: dez contatos, dez
compostas idênticas de 0. Ordenar
pontuações idênticas produz uma ordem arbitrária, e apresentá-la como lista de
prioridade é pior do que não dizer nada.

**Verifique isto antes de mostrar uma lista em ordem.** Se a composta mais alta e a mais baixa
diferirem em menos de 10 pontos, o modelo não separou nada. Diga isso com
clareza:

> *"Estes contatos têm pontuações quase idênticas: seu CRM não tem e-mails, ligações
> nem visitas ao site registrados para eles, então os sinais de engajamento e adequação estão todos vazios. Aqui
> estão eles ordenados pelo que o CRM sabe."*

Depois ordene por esta escala em vez da composta e rotule assim:

1. `hs_lead_status` — `NEW` antes de `IN_PROGRESS` antes de vazio
2. `hs_is_unworked` = `true` — ninguém tocou nele ainda
3. `hs_buying_role` — contém `DECISION_MAKER`, depois `CHAMPION`, depois os demais
4. `jobtitle` — palavras de senioridade (VP, Director, Head, Chief, Owner, Manager; em português, diretor, chefe, dono, gerente)
5. `num_associated_deals` ≥ 1 — já tem funil associado
6. `createdate` — os mais novos primeiro

**Nunca apresente a ordem da escala como pontuação.** Mostre-a como "ordenado por sinal do CRM"
e retire a coluna de pontuação numérica, para que o dono não leia uma
precisão que não existe.
