# ADR-0013 — AS-IS e TO-BE dentro do diagnóstico

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto aprovou a rota F3.2. As escolhas técnicas abaixo são do agente e ficam sujeitas à conferência do dono.
- **Aplica:** [ADR-0009](ADR-0009-data-d1.md) (D1), [ADR-0011](ADR-0011-recorded-runs.md) (execuções gravadas) e [ADR-0012](ADR-0012-sts5-study.md) (comandos).

## Contexto
**Fato:** o diagnóstico `DIAG-NN` já tinha perguntas e um diagrama AS-IS só de leitura. Não havia edição do processo nem TO-BE. Duas pessoas salvando ao mesmo tempo podiam apagar o trabalho uma da outra.

```mermaid
flowchart LR
  Q[Perguntas] -->|trazer| A[AS-IS<br/>etapas, sistemas, problemas]
  A --> C[Mudanças]
  A --> T((cálculo))
  C --> T
  T --> B[TO-BE]
  A --> R[Comparação]
  B --> R
  R -->|pessoa aprova| E[E3 e E4]
  R --> X[Arquivo BPMN]
```

## Decisão
**Dados**
- O processo MUST ficar na seção `design` do próprio `DIAG-NN`. Não há migração nova.
- Só as etapas de hoje e as mudanças são gravadas. O TO-BE MUST ser calculado, para os dois lados sempre baterem.
- WHEN o `design` tem etapas, THEN ele é o processo do diagnóstico. Gerar o diagrama das respostas passa a ser recusado, porque apagaria a edição.
- Toda gravação de diagnóstico MUST conferir se alguém gravou antes. Se sim, o servidor lê de novo e refaz o cálculo.
- WHEN outra pessoa mudou o mesmo item, THEN o servidor recusa. A tela mostra o dado atual e o que a pessoa escreveu.

**Conteúdo**
- Etapa, sistema e problema MUST dizer o que são: fato, hipótese, inferência ou projeção. Um fato MUST ter fonte.
- Mudança MUST ter efeito, premissa e forma de validar. Ela pode apontar uma intervenção do estudo STS5.
- Tempo não informado MUST aparecer como "—", nunca como zero.

**Documentos**
- E3 e E4 saem dos workflows `as-is-package` e `to-be-package`, com regras fixas e sem IA. Uma pessoa MUST aprovar antes de gravar.

**Flowable**
- O produto exporta BPMN 2.0 com `isExecutable="false"`. Ele não publica nem executa nada no Flowable.
- O adapter MUST esperar o contrato P08: versão, endereço e credencial. O processo já fica no D1 e não depende do Flowable.

## O que não fizemos
- A conta de tempo soma cada etapa uma vez. Repetição de laço e chance de cada caminho não entram.
- Decisão tem só duas saídas. WHEN um diagrama importado tem mais, THEN a tela diz quantas ligações não couberam.
- Etapas em paralelo não existem.
- Leitura de documentos com RAG fica na F3.4. Infográficos ficam na F3.5.

## Critérios de aceitação
| Critério | Onde é verificado |
|---|---|
| Uma pessoa vai das respostas ao E4 aprovado pela tela | `tests/e2e/specs/diagnostico.spec.ts` |
| Mudanças aleatórias nunca deixam ligação solta | `packages/abap-core/tests/unit/process.test.ts` |
| Respostas e etapas gravadas ao mesmo tempo não se perdem | `packages/abap-core/tests/integration/process.test.ts` |
| Convidado e anônimo não leem nem gravam | `process.test.ts`, `diagnostico.test.tsx`, `isolation.spec.ts` |
| Diagnóstico de um projeto não abre em outro | `process.test.ts`, `diagnostico.spec.ts` |
