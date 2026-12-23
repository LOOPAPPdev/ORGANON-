# DocuSign: buscar contratos para revisão

Use o conector MCP do DocuSign para puxar envelopes que aguardam assinatura.

## Buscar envelopes pendentes

Use `getEnvelopes` para listar envelopes com status `sent` ou `delivered` (aguardando ação do destinatário):

```
Tool: getEnvelopes
Params: { status: "sent" }  // ou "delivered"
```

Retorna uma lista de envelopes com: `envelopeId`, `emailSubject`, `createdDateTime`, `status`, `recipients`.

## Baixar o documento do envelope

Use `getEnvelope` com o `envelopeId` para obter os detalhes completos do envelope e depois baixe o documento para leitura.

## O que NÃO fazer

- Nunca chame `triggerWorkflow` nem qualquer ação que avance o envelope no processo de assinatura.
- Nunca chame `updateEnvelope` para modificar o documento.
- Nunca chame `createEnvelope`; esta habilidade só revisa.

## Alternativa

Se o DocuSign não estiver conectado ou o envelope não for encontrado:

```
"O DocuSign não está conectado; cole o texto do contrato ou anexe o arquivo diretamente."
```
