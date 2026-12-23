# Referência da API Canva Connect

URL base: `https://api.canva.com/rest/v1`  
Autenticação: token Bearer (OAuth 2.0). Escopos necessários: `design:content:read`, `design:content:write`, `asset:read`, `asset:write`, `brandtemplate:content:read` (só Enterprise).

---

## Sumário

1. [Requisitos por plano](#requisitos-por-plano)
2. [Modelos de marca (Enterprise)](#modelos-de-marca-enterprise)
3. [Preenchimento automático (Enterprise)](#preenchimento-automático-enterprise)
4. [Cópia de design (Pro/Teams)](#cópia-de-design-proteams)
5. [Envio de arquivos](#envio-de-arquivos)
6. [Exportação](#exportação)
7. [Códigos de erro](#códigos-de-erro)

---

## Requisitos por plano

| Recurso | Free | Pro | Teams | Enterprise |
|---------|------|-----|-------|------------|
| Criar designs | ✓ | ✓ | ✓ | ✓ |
| Listar os próprios designs | ✓ | ✓ | ✓ | ✓ |
| Modelos de marca (leitura) | — | — | — | ✓ |
| Preencher modelos de marca | — | — | — | ✓ |
| Envio de arquivos (kit de marca) | — | — | — | ✓ |
| Envio de arquivos (usuário) | — | ✓ | ✓ | ✓ |

---

## Modelos de marca (Enterprise)

**Listar modelos de marca:**
```
GET /brand-templates?query={keyword}&ownership=organization
```
Campos de interesse na resposta:
- `id` — passe-o ao preenchimento automático
- `title` — nome legível
- `thumbnail.url` — imagem de prévia
- `dataset[].label` — rótulos dos campos de preenchimento (por exemplo, "Headline", "ProductName")

Filtre pelo `title` que contenha a palavra-chave do tipo de peça (por exemplo, "post quadrado"/"square post", "story", "cabeçalho de e-mail"/"email header").

---

## Preenchimento automático (Enterprise)

Preenche os campos variáveis de um modelo de marca e cria um design novo:

```
POST /autofills
{
  "brand_template_id": "<template_id>",
  "title": "Liquidação de verão — Post 1",
  "data": {
    "Headline": { "type": "text", "text": "Liquidação de verão: 30% de desconto em velas" },
    "ProductImage": { "type": "image", "asset_id": "<uploaded_asset_id>" }
  }
}
```

Resposta: `{ "job": { "id": "<job_id>", "status": "queued" } }`

Consulte `GET /autofills/{job_id}` até `status == "success"`. A resposta
inclui `result.design.id`: use-o na exportação.

---

## Cópia de design (Pro/Teams)

Não existe um endpoint direto de "copiar modelo" para usuários Pro/Teams. Fluxo:

1. `GET /designs?ownership=any&query={template name}` — liste os designs pelo nome
2. Mostre os 3 primeiros ao usuário; obtenha a confirmação
3. `POST /designs` com `asset_type` para criar um design em branco com as
   dimensões certas; depois descreva o que o usuário precisa atualizar manualmente no Canva.

A geração de peças no Pro/Teams é semimanual: Claude cria a base do design e
preenche o que a API permite; o usuário aplica no Canva as edições da marca
e devolve o ID do design para a exportação.

---

## Envio de arquivos

Use quando o briefing citar fotos de produto guardadas na área de trabalho ou no
sistema de arquivos do usuário.

**Etapa 1 — Iniciar o envio:**
```
POST /asset-uploads
{ "name_base64": "<base64(filename)>", "types": ["image/jpeg"] }
```
Resposta: `{ "job": { "id": "<job_id>" }, "upload_url": "<presigned_s3_url>" }` 

**Etapa 2 — Enviar o arquivo:**
```
PUT <upload_url>
Content-Type: image/jpeg
Body: <bytes brutos do arquivo>
```

**Etapa 3 — Consultar até ficar pronto:**
`GET /asset-uploads/{job_id}` → espere `status == "success"` → registre `asset.id`.

Tamanho máximo do arquivo: 100 MB. Tipos aceitos: `image/jpeg`, `image/png`, `image/webp`.

---

## Exportação

**Por que exportar todo design:** a miniatura da resposta do preenchimento devolvida em
`design.canva.ai/...` é uma URL de CDN autenticada e de vida curta: ela expira
em minutos e aparece como um espaço quebrado com "Show Image" se incorporada
em uma imagem de markdown depois de expirar. A saída de `POST /exports` é uma
**URL permanente**, segura para incorporar em prévias na conversa, anexar a posts do
HubSpot e compartilhar com o dono.

Sempre exporte cada design depois da geração, antes de mostrar prévias.

```
POST /exports
{
  "design_id": "<design_id>",
  "format": {
    "type": "png",
    "export_quality": "regular",
    "pages": [1]
  }
}
```

Consulte `GET /exports/{job_id}` até `status == "success"`. A resposta inclui
`urls[]`: use `urls[0]` como link de prévia e como URL do anexo no HubSpot.

**Equivalentes no MCP do Canva** (ao usar o conector do Canva no Cowork em vez de
REST direto):

| Necessidade | Ferramenta MCP | Devolve |
|------|---------|---------|
| URL de prévia permanente | `export-design` | URL de download permanente (segura para incorporar) |
| Miniatura por página (mais estável do que a resposta do preenchimento, não permanente) | `get-design-thumbnail` | URL da miniatura da página |
| Só metadados do design | `get-design` | Título, dono, número de páginas, miniatura |
| Envio a partir da máquina do dono | `upload-asset-from-url` | `asset_id` (uma URL por chamada) |

**Orientação de formato por canal:**

| Canal | Tipo | Dimensões |
|---------|------|-----------|
| Feed do Instagram | `png` | 1080×1080 (quadrado) |
| Story do Instagram / capa de Reels | `png` | 1080×1920 |
| Feed do Facebook | `png` | 1200×630 |
| Cabeçalho de e-mail | `png` | 600×200 |

---

## Limites de uso e orçamento de geração

**Limite rígido:** 100 requisições por minuto por token.

**Custo por design:** ~5 chamadas de API: 1 `POST /autofills` + 1 `POST /exports`
+ ~3 rodadas de consulta (`GET /autofills/{job_id}`, `GET /exports/{job_id}`).
A cadência das consultas deve ser de 3-5 segundos; consultar mais rápido gasta cota sem
acelerar a conclusão.

**Teto seguro:** ~15-20 designs por minuto deixam uma folga confortável
abaixo do limite de 100 req/min.

**Ritmo recomendado (usado pela Fase 3):**

```
3 candidatos por linha × 1 linha por vez × intervalo de 30s entre linhas
= 6 designs (~30 chamadas de API) a cada 30 segundos
= 12 designs / minuto, cerca de metade do teto
```

**Fórmula do orçamento antes de começar:**

```
total_designs = (linhas destinadas ao Canva) × (candidatos por linha, padrão 3)
total_api_calls ≈ total_designs × 5
generation_time ≈ (total_designs / 12) minutos
```

**Padrão de recuo para `RATE_LIMIT_EXCEEDED`:**

1. Primeira vez na sessão → espere 60s e repita só aquele candidato. Trata
   o erro como um pico passageiro.
2. Segunda vez na mesma sessão, ou qualquer erro `quota_exceeded` / de limite
   diário → pare a geração e mostre o progresso ao dono. Não
   repita. A habilidade pergunta ao dono se deve (a) baixar para 1 candidato
   por linha restante, (b) pausar e retomar em 60 minutos ou (c) parar
   e passar às legendas com o que já foi gerado.

---

## Códigos de erro

| Código | Significado | O que fazer |
|------|---------|-----------|
| `PERMISSION_DENIED` | Falta um escopo ou o plano é o errado | Verifique o plano; peça ao usuário que reconecte o Canva com os escopos corretos |
| `DESIGN_NOT_FOUND` | ID de design errado | Liste os designs de novo e confirme o ID |
| `AUTOFILL_FIELD_NOT_FOUND` | Nome de campo do modelo não corresponde | Chame `GET /brand-templates/{id}` e releia `dataset[].label` |
| `RATE_LIMIT_EXCEEDED` | Requisições demais | Primeira vez: espere 60s e repita uma vez. Segunda vez: pare e pergunte ao dono (veja Limites de uso acima) |
| `JOB_FAILED` | O job assíncrono falhou | Verifique `job.error.message`; a causa comum é um arquivo grande demais |
