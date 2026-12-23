# Gmail: achar contratos anexados

Use o conector MCP do Gmail para achar contratos anexados em e-mails recentes.

## Procurar e-mails com contrato

Use `search_threads` com uma busca voltada a e-mails recentes com anexos:

```
Query: "has:attachment (contract OR agreement OR NDA OR MSA OR SOW OR contrato OR acordo) newer_than:14d"
```

## O que fazer com os resultados

1. Apresente uma lista curta (assunto, remetente, data) se vários candidatos corresponderem.
2. Peça ao usuário que confirme qual é antes de baixar.
3. Use `get_thread` para buscar a conversa completa e depois localize e leia o anexo.

## Alternativa

Se o Gmail não estiver conectado ou nenhum anexo correspondente for encontrado:

```
"Não achei um contrato anexado recente no Gmail; você pode encaminhá-lo ou anexar o arquivo diretamente?"
```

## O que NÃO fazer

- Não leia e-mails sem relação com o contrato (sem varredura geral da caixa de entrada).
- Não envie nenhuma resposta nem redija e-mail durante a revisão.
