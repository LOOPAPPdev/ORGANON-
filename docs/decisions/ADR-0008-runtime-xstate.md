# ADR-0008 — Runtime de workflows: XState

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto, ao aprovar a Fase 1 do ORGANON-STS5-UNIFIED-APP-001. O agente só registra.
- **Resolve:** P09 do [relatório de paridade](../unification/STS5-PARITY-REPORT.md).

## Contexto
**Fato:** o repositório já tem XState 5, regras de dependência em `engine.ts` e YAML validado por Zod (`@organon/workflows`).
**Fato:** hoje a execução é uma simulação por tempo. Nenhum agente roda e nada é gravado.
A arquitetura recebida sugere LangGraph, LangChain e LangSmith. O handoff manda reusar o XState antes de propor outro runtime.

```mermaid
flowchart LR
  Y["YAML do workflow"] --> Z["Zod"] --> X["XState<br/>regras e estados"]
  X --> E["Executor (Fase 2)"] --> D["Eventos e checkpoints<br/>ADR-0009"]
```

## Decisão
- O sistema MUST usar XState para estados, dependências e liberação de fases.
- WHEN uma etapa pedir um agente, THEN o executor da Fase 2 MUST ser chamado por um contrato; a máquina de estados MUST NOT conhecer o provedor de IA.
- LangGraph, LangChain e LangSmith MUST NOT ser instalados nesta etapa.
- IF um requisito verificável não couber no XState, THEN um ADR novo MUST mostrar o teste que falhou antes de trocar.

## Consequências
- Nenhuma dependência nova. As regras atuais e seus testes continuam valendo.
- Falta construir o executor, a gravação e a retomada (Fase 2).
- Rastreio de agentes não vem pronto: sai dos eventos gravados.

## Alternativas descartadas
LangGraph (segundo runtime, com os mesmos conceitos de estado e checkpoint que o projeto já decide) e Cloudflare Workflows (não avaliado com teste; continua possível como executor atrás do contrato).
