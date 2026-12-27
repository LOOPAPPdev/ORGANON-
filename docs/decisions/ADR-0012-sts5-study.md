# ADR-0012 — Estudo STS5 como modelo do projeto

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto aprovou a Fase 3 e a rota `/sts5`. As escolhas técnicas abaixo são do agente e ficam sujeitas à conferência do dono.
- **Aplica:** [ADR-0009](ADR-0009-data-d1.md) (D1) e [ADR-0011](ADR-0011-recorded-runs.md) (execuções gravadas).

## Contexto
**Fato:** até a Fase 2, `/sts5` só listava os seis domínios. O conteúdo de `/polis/dashboard` é demonstração.

```mermaid
flowchart LR
  P[Problema] --> F[Fronteira] --> A[Atores] --> R[Relações]
  P --> I[Iceberg]
  P --> V[Fatores] --> C[Relações causais] --> L[Laços]
  L --> H[Hipótese] --> E[Estoques e fluxos] --> T[Teste] --> S[Cenários]
  L --> M[Intervenções]
  P --> K[Indicadores]
  Q[Evidências]
```

## Decisão
**Dados**
- Cada projeto MUST ter um só estudo: o modelo `SYS-01`, na tabela `project_models`. Não há migração nova.
- O estudo MUST mudar só por comandos: gravar uma parte, adicionar um item ou remover um item. O servidor aplica o comando; a tela nunca envia o documento inteiro.
- WHEN outra pessoa mudou a mesma parte, THEN o servidor recusa. A tela mostra o texto atual e guarda à vista o que a pessoa escreveu.
- Um item em uso MUST NOT ser removido.
- Id de item MUST NOT ser reaproveitado.

**Conteúdo**
- Toda afirmação MUST dizer o que é: fato, hipótese, inferência ou projeção. Um fato MUST ter fonte.
- Atividade bloqueada MUST NOT receber conteúdo. A regra vale na API, não só na tela.
- Os laços MUST ser calculados a partir das ligações. Número par de "−" é reforço; ímpar é equilíbrio.
- A simulação MUST aparecer como simulada e só abrir depois da hipótese.

**Pacote E8**
- É o workflow `sts5-package`, com regras fixas e sem IA. Uma pessoa MUST aprovar antes de gravar.

**Mapas**
- O desenho MUST ser igual no servidor e no navegador. WHEN ligações se sobrepõem, THEN a tela avisa, e a tabela mostra todas.

## O que não fizemos
- A arquitetura propunha ids `STS5-ST-001…` para as atividades. Usamos nomes curtos (`problema`, `lacos`).
- A demora de uma ligação aparece no diagrama, mas não entra na simulação.
- Os testes automáticos conferem a conta. Eles não provam que o modelo descreve a realidade.

## Critérios de aceitação
| Critério | Onde é verificado |
|---|---|
| Uma pessoa vai do problema ao pacote E8 pela tela | `tests/e2e/specs/sts5.spec.ts` |
| Dois comandos ao mesmo tempo não se perdem | `packages/abap-core/tests/integration/studies.test.ts` |
| Convidado e anônimo não leem nem gravam | `isolation.spec.ts`, `sts5.test.tsx` |
| O estudo de um projeto não aparece em outro | `studies.test.ts`, `sts5.spec.ts` |
| Dois efeitos opostos no mesmo fator ficam visíveis no mapa | `sts5.test.tsx` |
