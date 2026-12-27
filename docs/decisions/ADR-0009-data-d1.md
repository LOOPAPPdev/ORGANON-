# ADR-0009 — Dados: manter o D1

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto, ao aprovar a Fase 1 do ORGANON-STS5-UNIFIED-APP-001. O agente só registra.
- **Resolve:** P10 do [relatório de paridade](../unification/STS5-PARITY-REPORT.md).

## Contexto
**Fato:** o app usa D1 com Drizzle: 16 tabelas e 8 migrações. Não há PostgreSQL neste repositório.
**Fato** ([limites do D1](https://developers.cloudflare.com/d1/platform/limits/), lidos em 2026-12-27): cada banco guarda até 10 GB, sem aumento, e processa uma consulta por vez. `batch()` junta gravações numa chamada.

## Decisão
- Execuções, eventos, checkpoints, aprovações e entregáveis MUST ficar no D1 `organon`, pelas migrações do `@organon/database`.
- Toda tabela nova com dado de cliente MUST ter `project_id`, e o serviço MUST conferir o acesso antes de ler.
- Eventos MUST ser gravados em lote. Arquivos e documentos completos MUST NOT ir para o D1.
- A migração para Neon ou outro PostgreSQL MUST NOT começar sem ADR próprio.

## Quando rever
IF um destes sinais aparecer, THEN abrir o ADR de troca:

| Sinal | Limite |
|---|---|
| Tamanho do banco | 7 GB (premissa: 70% do máximo) |
| Erro `overloaded` | Qualquer ocorrência repetida em produção |
| Necessidade de isolamento no banco (RLS) | Exigência de contrato ou lei |

## Consequências
- Sem gasto novo e sem migração de dados.
- O isolamento é do código, não do banco: cada consulta nova precisa de teste entre projetos.
- Cliente e membro da equipe ainda não existem no banco (N03). Entram na Fase 2, antes de dado real.
