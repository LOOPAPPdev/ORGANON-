# Referência da preparação de campanhas no HubSpot

Exige: **HubSpot Marketing Hub Professional** (ou superior).  
URL base: `https://api.hubapi.com`  
Autenticação: token Bearer (OAuth 2.0 ou token de aplicativo privado).

---

## Sumário

1. [Verificação do plano](#verificação-do-plano)
2. [Criar uma campanha](#criar-uma-campanha)
3. [Criar um post social](#criar-um-post-social)
4. [Verificar a fila agendada](#verificar-a-fila-agendada)
5. [Alternativa em CSV (usuários sem o Professional)](#alternativa-em-csv-usuários-sem-o-professional)
6. [Referência dos campos](#referência-dos-campos)

---

## Verificação do plano

Se não tiver certeza de que o usuário tem o Marketing Hub Professional:

```
GET /crm/v3/objects/companies?limit=1
```

Verifique o `subscriptionType` da conta. Se a API devolver 403 nos
endpoints sociais, diga ao usuário: "A preparação de campanhas no HubSpot exige o Marketing
Hub Professional. Seu plano atual não inclui isso. Posso exportar um
CSV de agendamento no lugar — serve?"

---

## Criar uma campanha

```
POST /marketing/v3/campaigns
{
  "name": "Liquidação de verão 2026 — Social",
  "startDate": "2026-06-01",
  "endDate":   "2026-06-30",
  "currencyCode": "<Moeda do bloco Contexto do negócio, por exemplo AUD>",
  "utm": {
    "source": "social",
    "medium": "owned",
    "campaign": "summer-sale-2026"
  }
}
```

Resposta: `{ "id": "<campaign_id>", ... }`. Guarde-o para associar os posts sociais.

---

## Criar um post social

Uma chamada por linha do calendário. Prepare como `SCHEDULED`, nunca `PUBLISHED`.

```
POST /marketing/v3/social/posts
{
  "campaignId": "<campaign_id>",
  "channelId":  "<hubspot_channel_id>",
  "content": {
    "body": "<texto da legenda aprovada>"
  },
  "scheduledAt": "2026-06-03T10:00:00Z",
  "attachments": [
    {
      "url": "<canva_export_png_url>"
    }
  ],
  "status": "SCHEDULED"
}
```

**`channelId`** — o ID da conta social no HubSpot (não o nome da plataforma).
Obtenha as contas conectadas:
```
GET /marketing/v3/social/channels
```
Associe pelo `type` (`INSTAGRAM`, `FACEBOOK`, `TWITTER`, `LINKEDIN`) e use o campo `id`.

**`scheduledAt`** — precisa estar no futuro (em relação ao momento da chamada
à API). Use o meio-dia local no fuso do dono, a menos que ele diga
outra coisa.

---

## Verificar a fila agendada

Depois de preparar todos os posts:

```
GET /marketing/v3/social/posts?status=SCHEDULED&campaignId=<campaign_id>
```

Mostre os resultados em uma tabela: data, canal, primeiros 60 caracteres da legenda, situação.
Dê a URL direta da campanha no HubSpot:
`https://app.hubspot.com/content/{portalId}/social/campaigns/{campaign_id}`

Diga ao usuário: "Os posts estão agendados e serão publicados automaticamente. Você pode
cancelar ou editar qualquer post no HubSpot antes do horário de envio."

---

## Alternativa em CSV (usuários sem o Professional)

Quando a preparação no HubSpot não estiver disponível, exporte um CSV que o usuário possa importar no
Buffer, no Later ou no agendador que preferir.

Cabeçalhos das colunas:
```
Date,Time,Channel,Caption,ImageURL,Status
```

Linha de exemplo:
```
2026-06-03,10:00 AM CDT,Instagram,"Liquidação de verão: 30% de desconto em velas ☀️ ...",https://canva.com/export/...,Scheduled
```

Diga ao usuário: "Preparei um CSV de agendamento, já que seu plano do HubSpot não
inclui a preparação de posts sociais. Você pode importá-lo no Buffer ou no Later. [caminho do arquivo]"

---

## Referência dos campos

| Campo | Tipo | Observações |
|-------|------|-------|
| `campaignId` | string | UUID da criação da campanha |
| `channelId` | string | De `GET /social/channels` |
| `content.body` | string | Texto da legenda; máximo de 2,000 caracteres |
| `scheduledAt` | ISO 8601 | Precisa ser um horário futuro; inclua o deslocamento do fuso |
| `attachments[].url` | string | URL pública (a URL de exportação do Canva funciona) |
| `status` | enum | Sempre `"SCHEDULED"` — nunca `"PUBLISHED"` |
