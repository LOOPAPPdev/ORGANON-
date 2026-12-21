---
name: polis-gate-review
description: Roda um único gate do harness POLIS (G0-intake … G6-release ou all) sobre harness/runs/<caso>, mostra cada predicado do contrato como passou/falhou e, se o gate exige pessoa, coleta e registra a decisão humana via human-review-coordinator. Use quando pedirem "checar o gate", "o caso pode avançar?", "aprovar o modelo", "registrar signoff" ou "/polis-gate-review <caso> <gate>".
argument-hint: "<caso> <gate|all>"
---

# POLIS Gate Review

1. Rode `node scripts/harness-gate.ts harness/runs/<caso> <gate>`. Saída: tabela de checks (`auto` ou `humano`) e código 0 (passou) ou 1 (falhou).
2. Mostre a tabela. Para cada check que falhou, diga qual agente corrige (ver `harness/skills-map.yaml → agents.<agente>.gate`).
3. Se o único check pendente for `humano`:
   - Despache `human-review-coordinator` em modo pacote.
   - Pergunte à pessoa a decisão (AskUserQuestion) e o nome dela.
   - Despache `human-review-coordinator` em modo registro com a resposta.
   - Rode o gate de novo e mostre o resultado.
4. Nunca registre aprovação sem resposta explícita de uma pessoa nomeada.

| Gate | Humano? | Fecha o passo de |
|---|---|---|
| G0-intake | sim (escopo) | intake-steward |
| G1-provenance | não | document-ingestor |
| G2-ontology | não | ontology-mapper |
| G3-evidence | não | evidence-analyst |
| G4-model | sim | model-reviewer |
| G5-simulation | não | scenario-simulator |
| G6-release | sim | decision-briefing |
