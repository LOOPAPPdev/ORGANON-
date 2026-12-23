---
name: criar-relatorio
description: >
  Transforma a descrição em palavras simples de um relatório recorrente em um relatório
  real e repetível: define as métricas, puxa os dados das fontes conectadas, entrega um
  resumo na conversa e uma planilha XLSX, e salva a definição para o mesmo relatório rodar
  de novo sob demanda ou com agendamento. Atende desde "vendas por loja comparadas ao ano
  passado" até contas a receber por idade ou mão de obra como percentual da receita.
  Funciona por completo com um CSV ou XLSX enviado quando não há conector. Use sempre que
  o dono pedir um relatório, painel, pacote de indicadores, resumo de métricas ou números
  recorrentes, inclusive "acompanhe isto toda semana", "preciso ver estes números todo
  mês", "monte um relatório sobre", "o mesmo relatório da última vez" ou "monte um painel
  de indicadores". Use mesmo quando ele citar as métricas sem usar a palavra relatório.
---

# Report Builder

The owner describes a report once. You build it, run it, and save the definition so it never has to be described again.

Owners are pulling numbers out of three dashboards by hand and trying to find the story themselves. The job is to end that.

## Step 1 — Check for an existing definition

Before anything else, read `referencias/relatorios-salvos.md` and check whether this report already exists. Also check for a `definicoes-de-relatorios.md` in the working directory — that's where definitions land when the skill folder isn't writable (see Step 7).

If the owner says "same report as last time," "run the weekly one," or names a report you have a definition for, skip straight to Step 4 and run it. Re-interviewing someone about a report they already defined is the fastest way to make this skill feel broken.

If nothing matches, continue.

## Step 2 — Turn the description into a spec

Owners describe reports loosely: "every Monday, sales by location versus last year, AR aging, and labor percent." That sentence contains four separate decisions. Resolve them into a spec using the format in `referencias/especificacao-do-relatorio.md`:

- **Metrics** — each one named, with its formula and source
- **Grouping** — by location, product, customer, channel, rep
- **Comparison** — versus prior period, versus last year, versus target
- **Period** — the window each run covers
- **Cadence** — one-off, weekly, monthly, quarterly

Infer what you reasonably can. "Sales by location vs last year" gives you the metric, the grouping, and the comparison — don't ask about those. Ask only about what's genuinely ambiguous, and ask it in one batch rather than one question at a time.

The two questions worth asking almost every time:

- Which period does each run cover — calendar month, trailing 30 days, month-to-date?
- Is a number like "labor percent" measured against revenue or against total costs?

Getting these wrong produces a report that looks right and is quietly wrong, which is worse than asking.

## Step 3 — Confirm the spec, once

Show the resolved spec back in a compact block. Ask for one confirmation, then build. Do not walk the owner through the spec field by field — they described this in one sentence and expect one answer.

If they correct something, apply it and go. Do not re-confirm a second time.

## Step 4 — Pull the data

Dispatch every source call in a single parallel batch. See `referencias/fontes-de-dados.md` for the metric-to-tool mapping.

Sources, tried simultaneously:

- **The ledger** — MYOB, NetSuite, QuickBooks, Xero, or Zoho Books, whichever is connected; peers per `../../compartilhado/neutralidade-de-conectores.md`. P&L lines, revenue, expenses, AR aging, AP, class and location splits. MYOB is P&L, AR, and payables only, three financial years back. If two ledgers are connected, ask which is the source of record and take totals from that one
- **HubSpot** — deals, stages, owners, close dates, pipeline value
- **PayPal, Square, Stripe** — settlements, fees, refunds, transaction detail
- **Shopify** — orders, SKU-level revenue, fulfillment status
- **Ramp, Expensify** — card spend and expense detail. Both are read sources here; Expensify is read-only search

If a source errors or returns nothing, record it and move on. Never block the whole report on one bad connector.

**No connectors at all is a supported path, not a failure.** Ask for a CSV or XLSX export, read it, and build the identical report from the file. Say so plainly: "I don't see a connected data source. Export the sales report from your system and drop it here — I'll build the same report from that." Owners with tool sprawl live in this mode, and the report is just as good.

## Step 5 — Compute and sanity-check

Compute every metric named in the spec. Then check the results before showing them. Read `referencias/armadilhas.md` for the failure modes that actually happen.

The checks that catch real errors:

- **Period boundaries.** A partial current month compared against a full prior month always looks like a collapse. Either compare like-for-like or label the partial period explicitly.
- **Double-counting.** A Shopify order and its Stripe settlement are one sale. If both sources are connected, pick one as the revenue source and note which.
- **Empty groups.** A location with no sales this period should appear with a zero, not vanish. A disappearing row reads as a data problem.
- **Totals that don't tie.** If the grouped rows don't sum to the total, say so rather than publishing a number you can't defend.

## Step 6 — Deliver

Two artifacts, always, in this order.

**The chat summary comes first.** Follow `referencias/modelo-de-saida.md`. Lead with what changed and what it means, not with a table dump. The owner asked for a report because they want a decision, not a spreadsheet.

Writing rules, same as every reporting skill in this plugin:

- Numbers lead, words follow. Not "sales were strong" — "USD 43,200, up 8% versus last year."
- Every number carries its comparison. A figure with no baseline is a missed insight.
- Name the outlier. "Portland is down 22%, the only location below last year" beats "results were mixed."
- Three findings maximum in the summary. The workbook holds everything else.

**Then the XLSX.** One tab per metric group, a summary tab first, raw pulled data on a final tab so the owner can check your math. Build it with a script rather than by hand.

**Then the report page, per the owner's stored output preference — never default to a markdown file.** Check the `## Business context` block's `Output preference` (shared style guide rule, `../../compartilhado/estilo-do-artefato.md`):

- **Visual artifact (the default):** render the report as an HTML page in the house style — each headline metric is a stat tile with its comparison as the context line; the grouped rows (by location, product, rep) are a table with right-aligned tabular-nums; any metric versus target carries a status pill (good on target, warn slipping, critical missed); the three findings open the page in their own panel; "n/a" sources go in one quiet footer line. Additive to the chat summary and the workbook, never a replacement.
- **docx / md / notion / canva preference:** deliver the same content in that form — a DOCX or markdown file, a Notion page created via the connector (named destination, never overwriting), or a Canva Doc created via the Canva connector (a new design each run, named with the date; tables become lists); fall back to the visual artifact if Notion or Canva is not connected — and say that is why. The XLSX still ships alongside.
- **Best for skill:** use the visual artifact — a report is read on screen and compared week to week.

## Step 7 — Save the definition

Append the spec to `referencias/relatorios-salvos.md` with the date it was created and the cadence. This is what makes the report recurring instead of one-off.

If that file can't be written — the skill folder is read-only in most installed runtimes — write the definition to `definicoes-de-relatorios.md` in the owner's working directory instead and say where it went. A definition that silently failed to save is the same bug as never saving it.

If the owner asked for a cadence, confirm it in one line: "Saved. I'll run this the first Monday of each month." Scheduling is a property of this skill — no separate command needed.

## After the run

One line: the report ran and the definition is saved. Then the single most relevant next step, with at most two others nearby:

- "The weekly pack, on schedule" runs `/entregar-relatorios` to wrap this in context on a cadence.
- "How's the business doing?" runs `ver-pulso-do-negocio` for the picture around these numbers.
- "Cash forecast" runs `prever-fluxo-de-caixa` when the report raised a cash question.

Max three offers. Never repeat an offer the owner declined this session.

## What not to do

- **Do not interview the owner about a report they already defined.** Check `relatorios-salvos.md` first, every time.
- **Do not ask permission to pull data.** The skill was invoked. Run it.
- **Do not invent a number.** If a source returned nothing, write "n/a" and name the source. A plausible-looking guess in a report the owner forwards to their bank is a serious failure.
- **Do not lead with the table.** The summary is the product; the workbook is the appendix.
- **Do not treat "no connectors" as a blocker.** The CSV path is a first-class mode.

## Reference files

- `referencias/especificacao-do-relatorio.md` — the spec format, with worked examples
- `referencias/fontes-de-dados.md` — metric to connector mapping, with fallbacks
- `referencias/modelo-de-saida.md` — exact structure for the chat summary and the workbook
- `referencias/relatorios-salvos.md` — stored report definitions, appended to over time
- `referencias/armadilhas.md` — the failure modes that produce confidently wrong reports

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
