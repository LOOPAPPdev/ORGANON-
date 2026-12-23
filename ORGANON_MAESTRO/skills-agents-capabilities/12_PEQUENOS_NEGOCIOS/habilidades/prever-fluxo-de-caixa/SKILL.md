---
name: prever-fluxo-de-caixa
description: >
  Lê contas a receber e a pagar, o histórico de prazos do caixa e os custos fixos
  conhecidos no sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books), no
  PayPal, Square ou Stripe, ou em um CSV enviado, e produz uma previsão de fluxo de caixa
  de 30/60/90 dias com faixas de confiança em variação percentual e alertas de risco
  nomeados. Entrega um resumo na conversa e um XLSX para baixar. Use quando o usuário
  pedir "faça a previsão do meu caixa", "vou conseguir pagar a folha?", falar de "quanto
  tempo o caixa dura" ou disser "aperto de caixa". Recorre ao envio de CSV quando nenhum
  conector está ativo.
compatibility: "Exige um ou mais destes: MCP de sistema contábil (MYOB, NetSuite, QuickBooks, Xero, Zoho Books), MCP do PayPal, MCP do Shopify, MCP do Square, MCP do Stripe, envio de arquivo (CSV como alternativa). A saída usa a skill xlsx."
---

# Previsão de fluxo de caixa

Produz uma previsão de fluxo de caixa de 30/60/90 dias, com faixas de confiança em
variação percentual e alertas de risco nomeados. Entrega duas partes: um resumo conciso na conversa
e uma planilha XLSX para baixar.

**Começo rápido**

> "Vou conseguir pagar a folha no mês que vem?"

O Claude puxa o saldo bancário atual, contas a receber e a pagar e custos fixos das fontes
conectadas, calcula as entradas e saídas esperadas em janelas de 30, 60 e 90
dias, aplica faixas de confiança com base na variação de pagamento de cada cliente e
aponta riscos específicos pelo nome.

---

## Fluxo de trabalho

### Etapa 1 — Identificar as fontes de dados disponíveis

Verifique quais conectores estão ativos. Puxe de todos os que estiverem, em um só lote:

1. O sistema contábil — MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, o que estiver conectado — para contas a receber por idade, contas a pagar, custos fixos e saldo de caixa. Sistemas contábeis são equivalentes (`../../compartilhado/neutralidade-de-conectores.md`); se houver dois conectados, pergunte qual é a fonte oficial e tire os totais só dele
2. PayPal — histórico de transações e prazos de repasse
3. Square — histórico de vendas e repasses
4. Stripe — histórico de cobranças e repasses
5. Shopify — pedidos (`list-orders`) como entrada, mais o prazo de repasse. O Shopify sozinho basta para rodar: em um comércio, ele costuma ser a maior entrada. A leitura de repasses pode falhar porque as permissões do conector excluem o Shopify Payments; nesse caso, peça ao dono o calendário de repasses e modele com isso; nunca deduza um atraso (`referencias/fontes-v2.md`)
6. Envio de CSV — quando nenhum conector está conectado

Se nenhum conector estiver ativo e nenhum arquivo estiver anexado, peça ao usuário para conectar
uma fonte ou enviar um CSV (dados tabulares de receitas/despesas, em qualquer formato razoável).
Registre na saída quais fontes foram usadas; isso afeta a largura da faixa de confiança.

**Sempre estabeleça o saldo inicial de caixa**: "vou conseguir pagar a folha?" é uma
pergunta sobre o saldo, não sobre o líquido. Puxe-o na Etapa 2, ou pergunte: "Quanto há
na conta da empresa agora, e em que data?" **Nunca suponha um.** Se
ninguém souber, abra a saída com "sem saldo inicial — só variação líquida" e retire
o dinheiro em caixa dos alertas de risco.

### Etapa 2 — Puxar os dados

**Do sistema contábil:**
- Balanço: saldos de banco e caixa com a data de referência, que são o saldo inicial
  (o MYOB não guarda nenhum; veja `referencias/fontes-v2.md`)
- Relatório de contas a receber por idade: nome do cliente, valor da fatura, data da fatura, vencimento, dias em aberto
- Contas a pagar: nome do fornecedor, valor devido, vencimento
- Custos fixos recorrentes: aluguel, folha, assinaturas (procure transações recorrentes)

**Do Gusto, quando conectado:**
- A data e o valor esperado da próxima folha e a frequência do calendário regular de
  pagamento: os números reais do maior custo fixo, em vez de deduzir a
  folha por transações recorrentes. Quando o Gusto e o sistema contábil discordarem sobre a
  folha, confie no Gusto para data e valor e diga isso na saída

**Do PayPal / Stripe / Square:**
- Histórico de repasses: data da transação, valor, data do repasse
- Use o atraso do repasse (data da transação → data do pagamento) para calcular a
  média e a variação do atraso de pagamento de cada fonte

**Do CSV enviado:**
- Interprete como dados tabulares de receitas/despesas
- Colunas obrigatórias (nomes flexíveis): data, valor, tipo (receita ou despesa), descrição
- Se as colunas forem ambíguas, mostre a linha de cabeçalho e peça ao usuário para confirmar a correspondência

### Etapa 3 — Calcular o histórico de prazos de pagamento

Para cada cliente com contas a receber (ou fonte de receita do CSV), calcule:
- **Atraso médio de pagamento** — média de dias entre a data da fatura/transação e o recebimento
- **Variação do pagamento** — desvio padrão do atraso nos últimos 6–12 pagamentos
- Use a variação para definir a largura da faixa de confiança (veja a Etapa 4)

Se houver menos de 3 pagamentos de um cliente, use a média da população como
estimativa pontual e aplique uma faixa de variação de ±30% como padrão. Ao rodar com
dados CSV com histórico suficiente (≥3 pagamentos por fonte), calcule a faixa
pela variação real dos pagamentos; não suponha ±30%.

### Etapa 4 — Montar a previsão de 30/60/90 dias

Produza três janelas de tempo: 0–30 dias, 31–60 dias, 61–90 dias.

Para cada janela, calcule:

| Linha | Método |
|---|---|
| Entradas esperadas | Contas a receber que vencem na janela, ajustadas pelo atraso médio de pagamento |
| Saídas esperadas | Contas a pagar que vencem na janela + custos fixos que caem na janela |
| Posição líquida de caixa | Entradas − Saídas |
| Faixa de confiança | ± variação média ponderada de pagamento como % das entradas esperadas |

Fórmula da faixa de confiança:
```
band_pct = weighted_avg_stddev_days / avg_payment_lag_days
low  = net_cash × (1 − band_pct)
high = net_cash × (1 + band_pct)
```

Arredonde band_pct para uma casa decimal. Limite a ±50%: uma variação maior significa que os
dados são escassos demais para modelar; aponte isso no lugar (veja a Etapa 5).

### Etapa 5 — Apontar riscos nomeados

Procure condições que levem a estimativa da faixa baixa a ficar negativa ou criem um
aperto de liquidez. Para cada risco achado, produza um alerta de uma linha:

- **Risco de cliente que atrasa:** "O cliente X costuma pagar com 18 dias de atraso; isso tira
  a fatura de USD 8,400 dele da janela de 30 dias e a leva para o dia 48."
- **Aperto na folha:** "A folha (USD 22,000) cai em 15 de abril. O saldo inicial de USD 31,000
  em 1º de abril, mais entradas, menos saídas, deixa o caixa da faixa baixa em 14 de abril
  em USD 19,200. Risco de falta: USD 2,800." Precisa de um saldo com fonte.
- **Aviso de poucos dados:** "Só 2 pagamentos registrados do cliente Y; faixa de
  confiança definida no padrão de ±30%."
- **Aviso de falta de conector:** "Rodando só com dados CSV, sem contas a pagar nem
  custos recorrentes em tempo real. As faixas de confiança estão mais largas que o normal."

Limite aos 5 maiores riscos por gravidade (maior impacto em dinheiro primeiro).

### Etapa 6 — Entregar as saídas

**Resumo na conversa** (sempre). Use uma tabela markdown para a previsão, não um bloco
de código cercado: a conversa apresenta tabelas markdown; um bloco cercado aparece
como texto monoespaçado cru. Formato:

- Linha de título: Previsão de fluxo de caixa — <intervalo de datas>
- Fonte(s): <conectores usados>
- Saldo inicial: AUD X,XXX em <data> (ou: nenhum registrado — só variação líquida)

Depois a previsão como tabela markdown, com valores no código da moeda do negócio
(`../../compartilhado/moeda-e-pais.md`), nunca um símbolo sozinho:

| Janela | Esperado | Baixo | Alto |
|---|---|---|---|
| Líquido 30 dias | AUD X,XXX | AUD X,XXX | AUD X,XXX |
| Líquido 60 dias | AUD X,XXX | AUD X,XXX | AUD X,XXX |
| Líquido 90 dias | AUD X,XXX | AUD X,XXX | AUD X,XXX |

Depois os riscos em uma lista curta sob "⚠ Riscos apontados: <quantidade>".

**Planilha XLSX** (sempre): leia primeiro `xlsx/SKILL.md` e depois produza três abas:

1. **Resumo** — a tabela da previsão de 30/60/90 com faixas de confiança. Abaixo de
   cada linha de janela, abra sublinhas com as transações individuais
   que formam as entradas (verde) e as saídas (vermelho). Isso torna as estimativas
   verificáveis sem sair da aba Resumo.

2. **Detalhe** — todas as transações agrupadas por janela, em ordem de data dentro de cada
   grupo. Inclua uma coluna de líquido acumulado (entradas acumuladas menos saídas dentro
   da janela) e uma linha de subtotal no fim de cada janela com total de
   entradas, total de saídas e líquido. Deixe em cinza as transações passadas, em uma
   seção separada no fim, para referência. Garanta que as três janelas tenham linhas mesmo
   que uma esteja vazia: mostre uma linha "Nenhuma transação nesta janela".

3. **Riscos** — os riscos apontados, com impacto em dinheiro e janela afetada.

Salve como `cash-flow-snapshot-[YYYY-MM-DD].xlsx`.

**A página da previsão** (sempre, junto com o resumo na conversa, nunca no lugar
dele), entregue conforme a preferência de saída salva do dono; nunca use um
arquivo markdown como padrão. Verifique a `Preferência de saída` do bloco `## Contexto do negócio`
(regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente a previsão completa como página HTML
  no estilo da casa. Os líquidos de 30/60/90 dias são blocos de número, com a faixa de
  confiança como linha de contexto de cada um; o detalhe das transações é uma tabela com
  valores em tabular-nums alinhados à direita; cada alerta de risco leva uma etiqueta de situação:
  critical para falta projetada, warn para cliente que atrasa e poucos dados;
  fontes e saldo inicial ficam em um pequeno painel no topo.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse. O XLSX ainda acompanha.
- **O melhor para a habilidade:** use o artefato visual; uma previsão é lida de relance
  e refeita com frequência.

---

## Depois da execução

Uma linha sobre o que acabou de acontecer: a previsão está pronta e os riscos têm nome.
Depois ofereça o próximo passo mais relevante, com no máximo outros dois próximos:

- Se foi apontado aperto na folha: "consigo pagar a folha?" roda `/planejar-folha`.
- "Quem me deve dinheiro?" roda `cobrar-faturas` para antecipar recebimentos.
- "Feche o mês" roda `/fechar-o-mes`, para que a próxima previsão use contabilidade limpa.

No máximo três ofertas, e nunca repita uma oferta que o dono recusou nesta sessão.

## Pontos de aprovação

Esta habilidade só lê: não há aprovação antes de gerar a previsão.

Lembre o usuário depois da entrega:
> "Esta previsão se baseia em [fontes listadas]. Ela não substitui orientação
> contábil: confirme com seu contador antes de tomar decisões de financiamento."

---

## Mais fontes e um agendamento

Leia `referencias/fontes-v2.md` para a correspondência completa:

- **Shopify** — prazo de entrada dos pagamentos, que costuma ser a maior entrada individual de um comércio e é repassado com um atraso que vale modelar
- **NetSuite** — um sistema contábil oficial, comum na ponta maior do segmento: contas a receber, contas a pagar, custos fixos e saldo de caixa por relatórios e SuiteQL
- **Xero** — um sistema contábil oficial: recebíveis por idade, contas, saldos bancários e a moeda e o ano fiscal da organização
- **Ramp** — gasto de cartão que ainda não chegou à contabilidade, o motivo mais comum de uma previsão ser otimista sem avisar
- **Saldos do Ramp** — saldos reais das contas empresarial e de tesouraria, com histórico. Quando o dono usa o Ramp como banco, este é um saldo inicial com fonte, e não um número que ele precisou lembrar
- **MYOB** — as partes de contas a receber e a pagar para quem usa MYOB. Só leitura, e não guarda **nenhum saldo de banco ou caixa**: nunca tire dele um saldo inicial

Nada muda na lógica da previsão. São partes adicionais do mesmo modelo.

### Rodar com agendamento

Esta habilidade pode ser agendada. A predefinição mensal é um aviso de caixa antes da virada do mês.

Ofereça uma vez, depois de uma previsão que o dono achou útil:

```
Quer isto todo mês, alguns dias antes do fim do mês? É quando é mais útil,
e é a mesma previsão que você acabou de receber.
```

O agendamento é uma propriedade desta habilidade. Não há comando separado para isso.

**Os campos de resumo do QuickBooks mentem.** Leia `../../compartilhado/armadilhas-de-relatorios-quickbooks.md` antes de citar qualquer total de um objeto de resumo do QuickBooks: o resumo de contas a pagar por idade abate créditos de fornecedores nas faixas e pode mostrar um valor vencido negativo, e o resumo do resultado pode informar despesas zero contra linhas reais. Some as linhas ou use a chamada de detalhe.

## Arquivos de referência

| Arquivo | Carregue quando |
|---|---|
| `referencias/armadilhas.md` | Um conector retornar dados inesperados ou a variação for extrema |
| `referencias/exemplos/exemplo-resolvido.md` | For modelar o formato de saída para um novo formato de dados |

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
