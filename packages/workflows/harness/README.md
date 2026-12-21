# Harness POLIS: Committee Intelligence

Este harness transforma uma matéria legislativa em contexto de decisão verificável para uma comissão. Ele é feito de agentes, skills, um workflow e gates. **Ele não toma decisão parlamentar.**

## 1. Visão geral

```mermaid
flowchart LR
  subgraph Principal["Conversa principal"]
    O[/skill polis-orchestrator/]
    GR[/skill polis-gate-review/]
  end
  subgraph Sub["Subagentes .claude/agents"]
    A0[intake-steward] --> A1[document-ingestor] --> A2[ontology-mapper] --> A3[evidence-analyst]
    A3 --> A4[systems-mapper] --> A5[model-reviewer] --> A6[scenario-simulator] --> A7[governance-auditor] --> A8[decision-briefing]
    HR[human-review-coordinator]
  end
  O -->|despacha 1 por passo| Sub
  O -->|gate| CLI[[scripts/harness-gate.ts]]
  CLI --> RUN[(harness/runs/&lt;caso&gt;/*.json)]
  O -->|G0 · G4 · G6| P((Pessoa nomeada))
  P --> HR --> RUN
```

**Fato:** subagentes do Claude Code não despacham outros subagentes. Por isso o orquestrador é uma **skill** que roda na conversa principal, e não um agente.

## 2. Camadas

| Camada | Arquivo | Papel |
|---|---|---|
| Contrato | `contract.yaml` | Agentes, artefatos, handoffs, gates e proibições. É a fonte das regras e não se edita à mão. |
| Mapa | `skills-map.yaml` | Liga cada agente às suas skills, aos agentes do app e ao gate que fecha o passo |
| Workflow | `workflows/committee-intelligence.yaml` | 9 passos em ordem, com entradas, saídas, gate e retorno se falhar |
| Agentes | `.claude/agents/*.md` | 10 subagentes com ferramentas mínimas |
| Skills | `.claude/skills/*/SKILL.md` | 2 do POLIS, 1 de diagramas e 15 vendorizadas com licença |
| Artefatos | `src/harness/artifacts.ts` | Schemas zod: cada JSON do caso precisa validar |
| Gates | `src/harness/gates.ts` | Uma checagem por predicado `pass_if` e uma por handoff |
| Estrutura | `src/harness/structure.ts` | Confere se contrato, mapa, workflow, agentes, skills e app combinam entre si |

## 3. Agente → skills → gate

| Passo | Agente | Skills | Agente do app | Gate | Pessoa? |
|---|---|---|---|---|---|
| s0 | intake-steward | lifeos-first-principles · thinking-toolkit | — | G0-intake | sim |
| s1 | document-ingestor | pdf-analyzer · pdf-ocr · table-extractor | extrator | G1-provenance | não |
| s2 | ontology-mapper | lifeos-systems-thinking · thinking-toolkit | ontologo · atores | G2-ontology | não |
| s3 | evidence-analyst | lifeos-bias-check · thinking-toolkit · why-tree | pesquisador · validador | G3-evidence | não |
| s4 | systems-mapper | lifeos-systems-thinking · cld-fluxo-integro · leverage-finder · constraint-finder · triz-dissolve | sistemico · causal · modelador | — | não |
| s5 | model-reviewer | ai-systems-coach · lifeos-first-principles · lifeos-root-cause-analysis | modelador | G4-model | sim |
| s6 | scenario-simulator *(opcional)* | ai-stockflow-builder (+ PySD/BPTK-Py) | simulador · analista | G5-simulation | não |
| s7 | governance-auditor | ai-evals · lifeos-bias-check | validador | — | não |
| s8 | decision-briefing | thinking-toolkit · cld-fluxo-integro | narrador · analista | G6-release | sim |
| — | human-review-coordinator | — | — | registra o signoff | — |
| — | **polis-orchestrator** (skill) | — | orquestrador | — | — |

## 4. Origem das skills (pacote `polis-harness`)

| Repositório | Licença | Skills | Situação |
|---|---|---|---|
| systems-thinking-skills | MIT | ai-systems-coach, ai-stockflow-builder, leverage-finder, constraint-finder, triz-dissolve, why-tree | vendorizadas |
| thinking-toolkit | MIT | thinking-toolkit | vendorizada (só SKILL, references, logic) |
| LifeOS | MIT | SystemsThinking, RootCauseAnalysis, FirstPrinciples, BiasCheck | vendorizadas com prefixo `lifeos-` |
| TerminalSkills | Apache-2.0 | pdf-analyzer, pdf-ocr, table-extractor | vendorizadas (3 de 1.146) |
| lenny-skills | MIT | ai-evals | vendorizada (1 de 76) |
| d-wwei/systems-thinking | **sem licença** | — | só referência; não copiar |
| PySD, BPTK-Py, SD-AI | ver cada repositório | — | fixadas em `references.lock.tsv`; `pnpm harness:refs` |

As licenças estão em `licenses/`. O resto do pacote ficou fora: 1.300 skills de outros domínios e a infraestrutura do LifeOS (hooks, daemons).

## 5. Como usar

```bash
pnpm harness:check
```
Confere a estrutura inteira e os gates do caso de exemplo.

```bash
pnpm harness:gate harness/runs/exemplo-pl-123-2025 all
```
Mostra cada check. No exemplo, G0–G3 passam e G4 espera a pessoa revisora.

```bash
pnpm harness:refs pysd
```
Baixa a referência de simulação no commit fixado.

No Claude Code, rode `/polis-orchestrator <caso>` para o caso inteiro, ou `/polis-gate-review <caso> G4-model` para um gate só.

## 6. Regras que o código aplica

- Um fato sem trecho (`document_id`, `start`, `end`, `quote`) não passa no G1. A meta é ≥95% dos fatos com trecho.
- A citação precisa ser igual a `texto[start:end]`, e o checksum precisa ser o do arquivo. O CLI confere os dois no disco.
- Os gates G0, G4 e G6 exigem um signoff de uma pessoa nomeada. "claude", "agente", "IA" e "sistema" são recusados.
- O G5 só passa se a versão simulada for a mesma versão aprovada no G4.
- O G6 exige limitações visíveis e que toda afirmação citada exista e tenha origem.

**Limitação:** o caso `exemplo-pl-123-2025` usa o texto **fictício** da PL do app. Ele serve para demonstrar os gates, não como análise real.
