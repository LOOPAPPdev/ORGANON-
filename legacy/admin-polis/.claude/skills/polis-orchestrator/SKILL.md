---
name: polis-orchestrator
description: Orquestra o harness POLIS Committee Intelligence de ponta a ponta. Lê harness/workflows/committee-intelligence.yaml, despacha um subagente por passo (intake-steward → document-ingestor → ontology-mapper → evidence-analyst → systems-mapper → model-reviewer → scenario-simulator → governance-auditor → decision-briefing), roda os gates G0–G6 e pede decisão humana nos gates humanos. Use quando o pedido for analisar uma matéria legislativa (PL, requerimento, veto) para uma comissão, rodar o harness, continuar um caso em harness/runs/<caso>, ou "/polis-orchestrator <caso>".
argument-hint: "<caso> [--de <passo>] [--sem-simulacao]"
---

# POLIS Orchestrator

Você roda na conversa principal. **Subagentes não despacham subagentes**: por isso a orquestração é esta skill, não um agente.

```mermaid
flowchart LR
  S0[s0 intake] -->|G0 humano| S1[s1 ingestão] -->|G1| S2[s2 ontologia] -->|G2| S3[s3 evidências]
  S3 -->|G3| S4[s4 sistêmico] --> S5[s5 crítica] -->|G4 humano| S6[s6 simulação opcional]
  S6 -->|G5| S7[s7 auditoria] --> S8[s8 relatório] -->|G6 humano| FIM[(relatório + memória)]
  S5 -.reprovado.-> S4
  S8 -.bloqueado.-> S3
```

## Entradas

- `<caso>`: id do caso. Pasta `harness/runs/<caso>/` (criada no s0).
- Matéria, pergunta da comissão, contexto e corpus autorizado: pedidos à pessoa se não vierem no prompt.

## Laço de execução

1. Leia `harness/contract.yaml`, `harness/skills-map.yaml` e o workflow. Se `harness/runs/<caso>/` já existir, retome do primeiro passo cujo gate não passa (`node scripts/harness-gate.ts harness/runs/<caso> all`).
2. Para cada passo, em ordem:
   1. Despache o subagente `agente` com a ferramenta Agent. O prompt MUST conter: caso, pasta, entradas (caminhos), saídas esperadas, gate e, numa retentativa, os checks que falharam.
   2. Rode `node scripts/harness-gate.ts harness/runs/<caso> <gate>` (se o passo tem gate).
   3. Checks automáticos falharam → volte ao passo `se_falhar` com os checks no prompt. Máximo 2 retentativas por passo; depois pare e relate.
   4. Passo `humano: true` → despache `human-review-coordinator` em modo pacote, mostre o resumo à pessoa e pergunte a decisão (AskUserQuestion). Nunca responda por ela.
   5. Despache `human-review-coordinator` em modo registro com `reviewer`, `decision`, `date`, `notes`. Rode o gate de novo.
3. `s6-simulacao` é opcional: pule com `--sem-simulacao` ou se a pessoa não aprovar parâmetros. O G5 não entra no `all` quando não há `scenario_runs.json`.
4. Ao terminar, mostre: tabela de gates (passou/falhou), artefatos, lacunas abertas e o link para `committee_report.json`.

## Regras

- Um passo por vez; não rode passos dependentes em paralelo. Passos sem dependência entre si podem ser despachados juntos.
- Nunca edite artefatos dos subagentes para fazer um gate passar.
- Gate humano sem resposta explícita = não aprovado.
- Proibições de `contract.yaml → prohibited` valem para você e para todos os subagentes.
- Custo: `why-tree` é multiagente e caro; só autorize se a pessoa aceitar.
- Saída em português, com tabela visual dos gates.

## Mapa agente → skills

Fonte única: `harness/skills-map.yaml`. Não repita a lista aqui.
