# ADR-0002 — DONE e VERIFIED exigem evidência

- **Estado:** aceito
- **Data:** 2026-12-21
- **Quem decidiu:** o dono do produto, por mensagem nesta sessão. O agente só registra; ele não aprova.
- **Substitui:** D-004 do ABAP (`legacy/abap/apps/abap/docs/governance/13_decision-log.md`). O D-004 estava `PROPOSED` e já citava "hard reject" como alternativa.

## Decisão
WHEN uma pessoa muda o status de uma atividade para `DONE` ou `VERIFIED`
AND a atividade não tem evidência
THEN o sistema MUST recusar a mudança (HTTP 400) e MUST NOT gravar o status.

- A regra MUST valer em todo caminho de escrita: as telas, a API REST e o domínio (`@organon/abap-core`).
- O MCP continua sem poder marcar `DONE` ou `VERIFIED` em nenhum caso. A regra de governança não muda.
- A permissão `activity.complete` continua obrigatória.

## Consequências
- Este é um comportamento diferente do ABAP: lá, o status era gravado e a tela só mostrava o alerta "NO EVIDENCE".
- Dados antigos que já estão em `DONE` sem evidência não são alterados. Eles continuam marcados pela sinalização.
- Para concluir uma atividade, a pessoa anexa a evidência antes.
