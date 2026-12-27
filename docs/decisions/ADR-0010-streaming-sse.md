# ADR-0010 — Streaming: SSE sobre eventos gravados

- **Estado:** aceito, implementado na Fase 2 ([ADR-0011](ADR-0011-recorded-runs.md))
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto, ao aprovar a Fase 1 do ORGANON-STS5-UNIFIED-APP-001. O agente só registra.
- **Resolve:** P12 do [relatório de paridade](../unification/STS5-PARITY-REPORT.md).

## Contexto
A tela precisa mostrar a execução ao vivo e continuar de onde parou.
**Fato** ([limites do Workers](https://developers.cloudflare.com/workers/platform/limits/), lidos em 2026-12-27): uma resposta HTTP pode durar enquanto a pessoa está conectada. Mas, numa atualização do runtime, a conexão aberta tem até 20 minutos para terminar. Logo, a queda é normal e a retomada é obrigatória.

```mermaid
sequenceDiagram
  participant T as Tela
  participant W as Worker
  participant D as D1
  W->>D: grava o evento 8
  W-->>T: envia o evento 8
  Note over T,W: a conexão cai
  T->>W: volta com Last-Event-ID 8
  W->>D: lê os eventos depois do 8
  W-->>T: envia 9, 10…
```

## Decisão
- O servidor MUST enviar eventos por SSE (`text/event-stream`).
- Cada evento MUST ter `sequence` crescente e único por execução. O campo `id` do SSE MUST ser esse número.
- O evento MUST ser gravado antes de ser enviado.
- WHEN a tela voltar com `Last-Event-ID`, THEN o servidor MUST enviar só os eventos seguintes, sem repetir nem pular.
- O servidor MUST conferir o acesso ao projeto ao abrir **e** ao retomar.
- O conteúdo do evento MUST NOT levar segredo nem documento completo.
- O formato segue o `RunEvent` da [especificação](../unification/ADR-PRD-FRD-SRS-STS5-ROUTE-INTEGRATION-001.md).

## Consequências
- A tela manda ações por HTTP comum; o SSE só leva do servidor para a tela.
- Fechar a aba não pode parar a execução: o executor não depende da conexão.
- Durable Objects ficam fora. IF o teste de concorrência da Fase 2 mostrar `sequence` repetido ou atraso, THEN abrir ADR.

## Alternativas descartadas
WebSocket (duas mãos sem necessidade) e consulta repetida (atraso e mais leituras no banco).
