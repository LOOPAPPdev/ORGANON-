# ADR-0014 — Flowable executa o TO-BE

- **Estado:** aceito
- **Data:** 2026-12-27
- **Quem decidiu:** o dono do produto definiu o Flowable como prioridade P0 e apontou o motor que já existe. As escolhas técnicas abaixo são do agente e ficam sujeitas à conferência do dono.
- **Resolve:** P08 (versão, endereço e credencial). **Muda:** a parte "Flowable" do [ADR-0013](ADR-0013-process-design.md). **Aplica:** [ADR-0009](ADR-0009-data-d1.md) (D1).

## Contexto
**Fato:** o produto ORGANON PME já usa o Flowable Open Source 8.0.0 em produção, por REST. O contrato é o mesmo aqui:

| Item | Valor |
|---|---|
| Versão | `flowable/flowable-rest:8.0.0` (Apache 2.0) |
| Endereço | Segredo `FLOWABLE_BASE_URL`, termina em `/flowable-rest`. Só HTTPS, menos no próprio computador |
| Credencial | Segredos `FLOWABLE_API_USERNAME` e `FLOWABLE_API_PASSWORD` (Basic) |
| Isolamento | `tenantId` por projeto: `organon.<cliente>.<projeto>` |

```mermaid
sequenceDiagram
  actor P as Pessoa
  participant O as ORGANON (D1)
  participant F as Flowable
  P->>O: publicar, iniciar, decidir
  O-->>P: gravado
  O->>F: acorda e envia
  alt responde
    F-->>O: próxima etapa
  else parado
    O->>O: guarda e tenta de novo
  end
```

## Decisão
**Gravação**
- Todo pedido MUST ser gravado no D1 antes de ir ao motor. A tela lê só o D1.
- `sync` MUST poder repetir sem duplicar: o id do caso é a chave de negócio no motor, e a versão tem nome único.
- WHEN o motor não responde, THEN o servidor faz uma só chamada e para. O que falhou espera de 5 s a 5 min, com intervalo crescente.
- Três caminhos enviam o que espera: depois de cada pedido, a tela aberta e o relógio do Worker, a cada 5 min.
- Só um executor MUST cuidar de um caso por vez, com reserva de 90 s.
- WHEN o motor recusa o pedido, THEN o caso para, mostra o motivo e aceita **Tentar de novo**.

**Conteúdo e segurança**
- O motor MUST receber só a estrutura e os códigos das etapas. Nomes, pessoas e observações ficam no ORGANON. Motivo: privacidade, e porque o Flowable executa `${…}` escrito em nomes.
- Toda resposta do motor MUST ter o `tenantId` do projeto. Se não tiver, é ignorada ou recusada.
- Só pessoa da equipe MUST publicar, iniciar, decidir e cancelar (`process.run`). Token e MCP não podem.

**Processo**
- Publicar congela o TO-BE em uma versão. Caso iniciado não muda de versão.
- Decisão vira tarefa com resposta sim ou não.
- Etapa automática vira tarefa de confirmação, porque nenhuma automação está ligada. A tela diz isso.

## O que não fizemos
- Nenhum SDK novo. São chamadas REST.
- DMN, CMMN, prazos e avisos por mensagem.
- Tarefa por pessoa: o app tem um só acesso de equipe. O nome de quem faz aparece, mas não restringe.
- Excluir um projeto apaga os registros no ORGANON. No motor fica só a estrutura, sem nomes.

## Critérios de aceitação
| Critério | Onde é verificado |
|---|---|
| Publicar, percorrer, voltar no "não" e terminar em um Flowable 8.0.0 real | `flowable.test.ts` e `diagnostico.spec.ts` com `FLOWABLE_*` |
| Pedido com o motor parado não se perde | `flowable.test.ts` |
| Resposta perdida não duplica caso nem etapa | `flowable.test.ts` |
| Nenhum texto chega ao motor | `flowable.test.ts` |
| Projeto, convidado, token e anônimo isolados | `flowable.test.ts`, `diagnostico.test.tsx` |

## Como testar com o motor real
Suba `flowable/flowable-rest:8.0.0` só em `127.0.0.1`, com usuário e senha próprios. Informe os três `FLOWABLE_*` no ambiente e rode os testes. Sem eles, a integração usa um motor simulado e o e2e pula a execução.
