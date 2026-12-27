# ADR-0011 — Execuções gravadas, aprovação e cliente do projeto

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto autorizou o escopo da Fase 2 ("cliente e membros no banco, execuções gravadas, retomada e streaming"). As escolhas técnicas abaixo são do agente e ficam sujeitas à conferência do dono.
- **Aplica:** [ADR-0008](ADR-0008-runtime-xstate.md) (XState), [ADR-0009](ADR-0009-data-d1.md) (D1) e [ADR-0010](ADR-0010-streaming-sse.md) (SSE).

## Contexto
**Fato:** até a Fase 1, a execução era uma simulação por tempo e nada ficava gravado. O banco não tinha cliente.

```mermaid
stateDiagram-v2
  [*] --> QUEUED
  QUEUED --> RUNNING
  RUNNING --> WAITING_APPROVAL: etapa pede uma pessoa
  WAITING_APPROVAL --> RUNNING: aprovar
  WAITING_APPROVAL --> CANCELLED: rejeitar
  RUNNING --> COMPLETED
  RUNNING --> FAILED
  FAILED --> RUNNING: retomar do checkpoint
  QUEUED --> CANCELLED
  RUNNING --> CANCELLED
```

## Decisão
**Gravação**
- Cada mudança MUST ser um único lote no D1: eventos, estado e checkpoint. Grava tudo ou nada.
- `sequence` MUST ser único por execução. A chave primária garante; quem perde a corrida não grava e tenta de novo.
- Só um executor MUST conduzir a execução por vez. Ele tem uma reserva de 60 s. WHEN a reserva vence, THEN outro pode assumir, e o antigo não grava mais.
- WHEN uma execução for retomada, THEN ela MUST continuar do último checkpoint. Etapa concluída não se repete.
- Criar execução MUST exigir `Idempotency-Key`. A mesma chave devolve a mesma execução.

**Agentes e skills**
- Skill MUST ter entrada e saída validadas por Zod e declarar suas ferramentas.
- Agente MUST ter permissão explícita para cada ferramenta. Sem ela, o app não sobe.
- O catálogo MUST conter só o que executa. Os 12 agentes do POLIS são demonstração e ficam fora até terem uma skill real.

**Aprovação**
- Só uma pessoa da equipe MUST aprovar, pelo app. Token e MCP não aprovam.
- A gravação do entregável MUST conferir a aprovação no banco, mesmo se o workflow esquecer a etapa.

**Cliente**
- Uma execução MUST pertencer a um projeto com cliente. Sem vínculo, a resposta é `client_required`.
- WHEN o projeto já tiver execução ou entregável, THEN o cliente dele não muda.
- Membro de cliente é só cadastro. Ele MUST NOT abrir o app: o acesso continua vindo do login da equipe ou do convite ao studio.

**Entregáveis**
- E1–E16 são um catálogo versionado de tipos, não uma cota por projeto.
- Versão gravada não muda. Toda versão MUST ter ao menos uma fonte. Escrita direta pela API nasce rascunho.

## Consequências
- O primeiro workflow real é o E5: lê as atividades, monta o roadmap por regras fixas, espera a aprovação e grava. Não usa IA.
- A execução segue depois da resposta com `waitUntil`, que a Cloudflare limita a 30 s. Hoje as etapas levam milissegundos. IF um agente precisar de mais, THEN a Fase 3 MUST escolher Queues, Workflows ou Durable Objects com teste.
- WHEN o executor cair, a execução fica parada até alguém clicar em **Retomar**. Não há retomada automática.
- O teste de concorrência do ADR-0010 passou: dez executores e vinte mensagens, sem `sequence` repetido. Durable Objects continuam fora.
- O streaming lê o D1 a cada segundo por tela aberta e fecha a cada 5 min; o navegador volta sozinho.

## Alternativas descartadas
Coluna `client_id` em `projects` (muda uma tabela do ABAP e quebra toda leitura de projeto se a migração atrasar); criar um cliente por projeto na migração (inventaria dado); evento e estado em gravações separadas (uma queda no meio deixaria os dois diferentes).
