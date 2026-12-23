# Exemplo resolvido: gerente de produto sênior

## Entrada

Mensagem do usuário:
> "Precisamos contratar um gerente de produto sênior para a equipe de pagamentos. A pessoa vai
> assumir o roteiro da nossa experiência de checkout. Queremos 5+ anos de experiência como gerente de produto,
> de preferência com fintech ou pagamentos. Aceita remoto, preferência por NYC.
> A remuneração é USD 160–185k de base. Três rodadas de entrevista: triagem com recrutador, conversa aprofundada
> com o gestor da vaga e uma banca com dois gerentes de produto seniores. Mande a proposta pelo DocuSign quando
> chegarmos lá."

---

## Fase 1 — O que o Claude extrai

| Campo | Valor |
|---|---|
| Título do cargo | Gerente de produto sênior |
| Equipe / função | Equipe de pagamentos |
| Principais responsabilidades | Assumir o roteiro da experiência de checkout |
| Obrigatórios | 5+ anos de experiência como gerente de produto |
| Desejáveis | Experiência em fintech ou pagamentos |
| Local | Aceita remoto, preferência por NYC |
| Remuneração | USD 160–185k de base |
| Processo de entrevistas | 3 rodadas: triagem com recrutador, conversa com o gestor da vaga, banca de gerentes de produto seniores (2 pessoas) |
| Entrega da proposta | DocuSign |

O Claude confirma e faz exatamente uma pergunta:
> "Entendi: pacote de contratação para um gerente de produto sênior na equipe de pagamentos, USD 160–185k,
> aceita remoto, NYC. Uma pergunta antes de começar: você tem uma descrição de cargo
> ou um modelo de carta-proposta que eu deva usar como ponto de partida, ou
> monto do zero?"

---

## Saída esperada

### `Senior-PM-Job-Post.docx`

A estrutura segue `../estrutura-da-vaga.md`:

1. **Abertura** — por que este cargo existe agora: a equipe de pagamentos está ampliando a
   experiência de checkout e precisa de alguém que assuma o roteiro de ponta a ponta.
2. **Sobre a empresa** — 3–4 frases (o Claude pergunta ou deduz do contexto).
3. **Sobre o cargo** — como é o sucesso em 12 meses: um checkout mais rápido e
   confiável, com conversão mensuravelmente maior.
4. **O que você vai fazer** — 5–6 itens, iniciados por verbo de ação (ex.: "Assumir o roteiro do
   checkout, da descoberta ao lançamento…").
5. **O que procuramos** — Obrigatório: 5+ anos como gerente de produto, conforto com dados,
   boa comunicação escrita. Desejável: experiência no domínio de fintech ou pagamentos.
6. **Remuneração** — salário base de USD 160,000–USD 185,000.
7. **Como se candidatar** — uma frase.

Meta de tamanho: 500–650 palavras.

---

### `Senior-PM-Interview-Guide.docx`

A estrutura segue `../estrutura-do-guia-de-entrevista.md`:

- **Resumo do cargo** — um parágrafo que lembra aos entrevistadores o que estão avaliando.
- **Mapa das etapas** — 3 etapas, cada entrevistador, cada competência.
- **Etapa 1: triagem com recrutador** — comunicação, adequação básica, logística.
  As perguntas focam a trajetória de carreira e a logística (remuneração, data de início, trabalho remoto).
- **Etapa 2: conversa com o gestor da vaga** — condução do roteiro, contexto de pagamentos, priorização
  sob restrições. 5–6 perguntas comportamentais; 2–3 perguntas de aprofundamento cada.
- **Etapa 3: banca de gerentes de produto seniores** — dividida entre os dois participantes. O participante A cuida do
  julgamento de produto (como a pessoa faz escolhas); o participante B, da colaboração
  entre áreas (como trabalha com engenharia e design). As perguntas são distribuídas antes,
  para que o candidato não ouça a mesma coisa duas vezes.
- **Critérios de pontuação** — descrições 1/3/5 escritas especificamente para um cargo de produto em pagamentos
  (não genéricas). Exemplo para "Iniciativa": 5 = identificou por conta própria um modo de falha do
  checkout que ninguém pediu para acompanhar, conduziu a correção, documentou para a equipe.
- **Guia de discussão final** — os entrevistadores mostram as notas antes da discussão; concentre a discussão
  nas notas divergentes.

---

### `Senior-PM-Offer-Letter.docx`

Baseada em `../modelo-de-carta-proposta.md`. Preenchida onde há dados:

| Campo | Valor |
|---|---|
| `[TÍTULO DO CARGO]` | Gerente de produto sênior |
| `[SALÁRIO ANUAL]` | `USD 160,000–USD 185,000 — confirmar o valor exato com o RH antes de enviar` |
| `[NOME COMPLETO DO CANDIDATO]` | Deixado em branco |
| `[DATA DE INÍCIO PROPOSTA]` | Deixado em branco |
| `[DATA DE VALIDADE DA PROPOSTA]` | Deixado em branco |
| Cláusula at-will | Incluída |
| Aviso de revisão jurídica | Incluído |

---

## Fase 6 — Fluxo esperado no navegador

1. O Claude navega até `https://app.docusign.com` e confirma o estado do login.
2. Clica em "Start → Send an Envelope".
3. Envia `Senior-PM-Offer-Letter.docx`.
4. Pergunta: "Qual é o nome completo e o e-mail do candidato?"
5. Acrescenta o candidato como Signer; acrescenta o usuário como CC, se pedido.
6. Define o assunto: `Proposta de emprego — Gerente de produto sênior na [Nome da empresa]`.
7. Posiciona os campos Signature e Date Signed na linha de aceite.
8. Salva como rascunho; NÃO envia.
9. Devolve a URL do rascunho e diz ao usuário que revise antes de confirmar em Send.

**Critérios de aprovação:** o usuário abre a URL do rascunho, vê a posição correta das assinaturas
e pode enviar com um clique. O status do envelope é "Draft" até o usuário agir.
