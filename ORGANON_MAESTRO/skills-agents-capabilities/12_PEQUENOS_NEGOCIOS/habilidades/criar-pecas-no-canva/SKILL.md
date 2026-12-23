---
name: criar-pecas-no-canva
description: >
  Recebe um briefing de conteúdo aprovado e executa a campanha do começo ao fim: monta o
  calendário de publicações, gera peças no Canva para redes sociais, redige legendas e
  textos de e-mail e prepara os envios sociais no HubSpot. O Canva é usado só para redes
  sociais (Instagram, Facebook, X, LinkedIn); o conteúdo de e-mail é redigido em texto
  simples e mostrado na conversa para o dono enviar pela própria ferramenta. Cada etapa
  exige aprovação explícita do dono. É o executor de campanha única: entra um briefing
  pronto, sai uma campanha completa. Use quando o dono entregar ou indicar um briefing
  aprovado: "rode este briefing", "execute a campanha", "transforme este briefing em
  posts", "monte a campanha do plano que aprovamos". Para publicações do dia a dia sem
  briefing, como "preciso postar mais" ou "o que devemos postar", use
  produzir-conteudo-social, que cuida do calendário permanente.
---

# Criador de peças no Canva

## Escopo

Esta habilidade conduz uma campanha em cinco fases em sequência, cada uma condicionada à aprovação
do dono:

```
briefing → calendário → inventário de materiais → designs no Canva → textos → preparação no HubSpot
```

| Caminho | Canais | O que esta habilidade produz |
|------|----------|--------------------------|
| Canva (social) | Instagram, Facebook, X/Twitter, LinkedIn | Design do Canva + legenda + post agendado no HubSpot |
| Só texto | E-mail (boletim, marketing, sequência) | Assunto + pré-cabeçalho + corpo, mostrados na conversa para o dono enviar |

**O Canva não é usado em linhas de e-mail em nenhuma circunstância**: sem modelos,
sem preenchimento automático, sem cópias de design, sem envio de arquivos, sem exportações. Gráficos
de e-mail estão fora do escopo desta habilidade porque o preenchimento automático de modelos de e-mail
produz gráficos genéricos quando há mais espaços de imagem do que fotos
disponíveis, e as miniaturas das variações não aparecem nas prévias da conversa. Se o
dono pedir um design de e-mail no Canva, veja em `referencias/armadilhas.md` as
palavras para redirecionar.

---

## Antes de começar

Antes da Fase 1, confirme:

1. **Briefing.** O usuário citou ou colou um briefing aprovado. Se não:
   "Preciso do briefing de conteúdo antes de montar a campanha. Você
   tem um da habilidade planejar-conteudo ou quer escrever
   um agora?"

2. **Plano do Canva.** Pro/Teams exigem que o usuário escolha o modelo manualmente na
   própria biblioteca (sem API de preenchimento automático). Enterprise pode preencher a partir de modelos
   de marca.

3. **Plano do HubSpot.** A preparação de posts sociais exige o Marketing Hub Professional.
   Starter ou Free → pule a Fase 5 e exporte um CSV no lugar
   (veja [referencias/preparar-no-hubspot.md](referencias/preparar-no-hubspot.md)).

4. **Materiais da marca.** Se houver uma loja conectada (Shopify ou Square,
   equivalentes, `../../compartilhado/neutralidade-de-conectores.md`), leia primeiro a lista
   de produtos: títulos, URLs de imagens e preços de todo produto citado no briefing.
   Só leitura: nada é enviado ao Canva até a etapa 5 da Fase 2, e então
   só as imagens de que os espaços do calendário aprovado precisam. Essa lista é o
   inventário inicial de fotos; pergunte só sobre produtos para os quais a loja não tem
   imagem. As regras de coleta (que campos, a regra de alegação de preço) estão em
   [../produzir-conteudo-social/referencias/materiais-do-shopify.md](../produzir-conteudo-social/referencias/materiais-do-shopify.md)
   (escrito para o Shopify; as imagens do catálogo do Square seguem as mesmas etapas
   a partir do inventário de ferramentas). Sem loja,
   confirme o caminho das fotos de produto no disco ou que o kit de marca está
   ativo no Canva.

5. **Orçamento de geração.** Estime o volume da campanha no Canva e mostre-o
   antes de a Fase 1 começar. O padrão são 3 candidatos por linha destinada ao Canva;
   cada design custa ~5 chamadas de API (preenchimento + exportação + consultas).

   ```
   Orçamento de geração desta campanha:
     Linhas do Canva (social): 8
     Candidatos por linha:  3   (padrão — diga "um candidato só" para usar 1)
     Total de designs:      24
     Chamadas de API (aprox.): ~120  (preenchimento + exportação + consultas)

   Limite do Canva: 100 requisições/minuto. Isto leva ~2-3 minutos de
   geração, bem dentro dos limites do seu plano. Prossigo?
   ```

   Se o total previsto de designs passar de 30, recomende logo o modo de um candidato
   só: campanhas grandes ficam sem folga depressa. O dono pode
   trocar o padrão para 1, 2 ou 3 candidatos por linha antes de a Fase 1
   começar. Fixe o valor escolhido para a sessão inteira.

---

## Fluxo de trabalho

### Fase 1 — Calendário de publicação

Tire do briefing: temas de conteúdo, canais, cadência, datas fixas
(lançamentos, promoções, feriados).

Monte uma tabela de calendário com uma coluna `Caminho` que encaminhe toda linha ao
Canva ou à redação só de texto:

| Data | Canal | Caminho | Tema | Tipo de peça | Ângulo da legenda/do assunto |
|------|---------|------|-------|------------|-----------------------|
| 2 de jun | Feed do Instagram | Canva (social) | Lançamento do linho | Post quadrado | "finalmente, um vestido…" |
| 5 de jun | E-mail | Só texto | Lançamento do linho | Corpo de e-mail | "Linho que respira de verdade" |

Marque toda linha de e-mail como `Só texto` antes de apresentar. Limite a 30
dias, a menos que o briefing diga outra coisa. Aponte logo os conflitos de agenda (dois
posts no mesmo dia sobre o mesmo produto).

**Ponto de controle 1.** Apresente o calendário. Pergunte: "Isto corresponde ao plano?
Alguma data a mudar, canal a acrescentar ou tema a trocar?" Repita até a
aprovação e depois reafirme a divisão em voz alta ("N linhas passam pelo Canva, M
linhas passam pela redação só de texto") antes de seguir. Pegar um
erro de classificação aqui é grátis; pegá-lo depois de gerar designs
não é.

---

### Fase 2 — Inventário de materiais (só linhas do Canva)

Linhas de e-mail pulam esta fase por inteiro. Para cada linha `Canva (social)`, monte
um manifesto do que o modelo precisa e do que já está disponível.

1. **Liste todo espaço de imagem pelo nome.** Posts quadrados do Instagram costumam
   ter de 1 a 2 espaços de imagem; carrosséis e grades de produtos podem ter 5 ou mais. Liste-os
   um a um (`Header_Image`, `Product1_Image`, `Product2_Image`,
   …), nunca agrupados como "imagens de produto".
   - Enterprise: leia os nomes dos campos em `dataset[].label` no modelo de
     marca (`GET /v1/brand-templates/{id}`).
   - Pro/Teams: conte cada retângulo de imagem distinto do modelo.

2. **Inventarie os materiais disponíveis.** Conteúdo de texto do briefing (nomes de
   produtos, texto da oferta, slogans, preços), URLs de imagens de produto lidas da
   loja conectada antes de começar (enviadas na etapa 5, só para os
   espaços de que a tabela de lacunas precisa, e registradas então por `asset.id`), fotos de
   produto já enviadas ao Canva (`GET /v1/assets`) ou no disco do dono,
   cores e fontes do kit de marca (Enterprise). Um preço em uma legenda
   vem do valor devolvido pela loja ou do briefing, nunca da
   memória.

3. **Monte a tabela de lacunas espaço a espaço.** Uma linha por espaço por design, não
   por design.

   | Data | Nome do espaço | Tipo do espaço | Material disponível | Situação |
   |------|-----------|-----------|-----------------|--------|
   | 2 de jun | Hero_Image | imagem | bloom_summer.jpg → asset_id pendente | enviar |
   | 2 de jun | Headline | texto | "Linho de verão, finalmente" | pronto |
   | 9 de jun | Product1_Image | imagem | — | **FALTA** |

4. **Resolva com o dono as diferenças entre espaços e materiais.** Se o modelo tiver
   mais espaços de imagem do que as fotos que o briefing fornece, pare e pergunte:

   ```
   O modelo "Summer Carousel" tem 5 espaços de imagem. O briefing me deu 1
   foto (bloom_summer.jpg). Como devo preencher os outros 4?

     1. Reutilizar a mesma foto nos 5 espaços
     2. Você me envia mais 4 fotos (caminhos dos arquivos)
     3. Escolher um modelo mais simples, com menos espaços
   ```

   Nenhuma chamada de geração até o dono escolher. Gerar com espaços vazios
   produz designs cheios das paisagens genéricas padrão do Canva.

5. **Envie as fotos que faltam e registre IDs de material verificados.** Envie por
   `POST /v1/asset-uploads` e consulte `GET /v1/asset-uploads/{job_id}`
   até `status == "success"`. Registre o `asset.id` da resposta: é
   o único valor que funciona em um campo de imagem de preenchimento automático. Passar uma
   string vazia, uma URL, um caminho de arquivo ou um ID vencido mostra em silêncio
   a paisagem de banco de imagens do Canva no lugar da foto.

6. **Confirme o manifesto.** Mostre ao dono a tabela completa espaço a
   espaço, com todo espaço resolvido e todo `asset.id` de imagem confirmado.
   É a última parada antes das chamadas à API do Canva.

---

### Fase 3 — Geração de designs no Canva

Antes de qualquer chamada à API do Canva, releia o calendário e descarte toda linha cujo
`Caminho` não seja `Canva (social)`. Linhas de e-mail não passam por esta
fase.

Gere os designs **uma linha do calendário por vez**, com 3 candidatos por linha
(ou o valor escolhido antes de começar). Cada linha segue o mesmo ciclo:
gerar candidatos → verificar → exportar → conferir visualmente → repetir as falhas
→ apresentar → esperar a escolha do dono → próxima linha. Pause 30 segundos entre
linhas. Isso limita a rajada a 3 gerações + 3 exportações a cada ~30s, bem
abaixo do limite de 100 req/min do Canva. Não rode várias linhas em paralelo;
uma linha por vez é a proteção que impede o dono de bater na
cota no meio da campanha.

**Cadência das consultas.** Consulte a situação do job a cada 3-5 segundos, não mais rápido.
Intervalos menores gastam cota sem acelerar a conclusão.

**URLs de prévia — só um tipo é seguro para incorporar.** As respostas do preenchimento automático
devolvem miniaturas de `design.canva.ai` que expiram em minutos; incorporá-las
como imagens de markdown produz espaços quebrados com "Show Image".
As URLs permanentes de exportação (`export-download.canva.com` ou a ferramenta MCP
`export-design`) não expiram. Os carrosséis nativos do Cowork mostram o resultado do
preenchimento direto, usando a sessão autenticada do conector: deixe
que apareçam sozinhos, não os incorpore de novo.

#### Ciclo da linha

1. **Defina o modelo.** (Uma vez por sessão: o mesmo modelo em todas as linhas,
   a menos que o calendário misture tipos de peça.)
   - Enterprise: `GET /v1/brand-templates` filtrado por tipo de peça.
   - Pro/Teams: `GET /v1/designs?ownership=any&query={template name}`,
     mostre os 3 primeiros ao dono e confirme um antes de gerar.

2. **Gere os candidatos da linha em paralelo.** Dispare os 3
   candidatos da linha ao mesmo tempo (ou N, conforme o combinado antes de começar).
   - Enterprise: `POST /v1/autofills` por candidato, com o ID do modelo
     e os valores dos campos. Consulte todos os jobs ao mesmo tempo.
   - Pro/Teams: `POST /v1/designs` para criar cópias. Descreva as edições de texto e
     de imagem que o dono aplica no Canva; recolha os IDs dos designs.

3. **Verifique a situação do job.** Para cada candidato, confirme que
   `GET /autofills/{job_id}` devolveu `status == "success"` e que
   `result.design.id` está presente. Trate os erros por design:
   - `JOB_FAILED` → leia `job.error.message`, corrija os valores dos campos ou
     os IDs de material e tente mais uma vez.
   - `RATE_LIMIT_EXCEEDED` (primeira vez nesta sessão) → espere 60s e repita
     só aquele candidato uma vez. Isso resolve picos passageiros.
   - `RATE_LIMIT_EXCEEDED` (segunda vez nesta sessão) **ou** qualquer erro
     `quota_exceeded` / de limite diário → pare a geração na hora.
     Não repita. Mostre o progresso e pergunte:

     ```
     O Canva está limitando a campanha. Situação até agora:
       ✓ Gerados:    Posts 1-4 (12 designs)
       ⏸ Faltam:     Posts 5-8 (12 designs ainda não gerados)

     Como devo prosseguir?
       1. Passar a 1 candidato por linha restante (4 designs no total) — termina agora
       2. Pausar a campanha — retomar em 60 minutos, quando a cota se renovar
       3. Parar a geração — trabalhar com o que temos e passar às legendas
     ```

     Espere a escolha do dono. Não fique repetindo em ciclo.

4. **Exporte cada candidato bem-sucedido para um PNG permanente.** Dispare as
   exportações da linha em paralelo.
   - REST: `POST /v1/exports` com `format.type: "png"`, consulte
     `GET /v1/exports/{job_id}` até o sucesso e registre `urls[0]`.
   - MCP do Canva: `export-design` com o ID do design.

   Essas URLs permanentes são as que entram nas prévias e são anexadas
   ao post do HubSpot depois. A miniatura da resposta do preenchimento nunca é usada
   dali em diante.

5. **Verifique visualmente cada exportação.** Olhe a imagem e rejeite qualquer um
   destes casos: todos indicam um espaço não preenchido ou o material errado:
   - Paisagem genérica com nuvens e colinas verdes (o espaço reservado padrão
     do Canva)
   - Retângulos de cinza sólido onde deveria haver uma foto
   - Texto lorem ipsum ou padrão do modelo
   - Assunto que não corresponde ao briefing (produto errado, marca errada)

   Se um candidato não passar na verificação: confira de novo o manifesto do
   espaço afetado, corrija o `asset.id`, gere de novo só aquele candidato,
   exporte e verifique outra vez.

6. **Repita por candidato em falhas parciais.** Se 1 de N candidatos da
   linha falhou na Etapa 3 ou 5, gere de novo só aquele: não refaça
   a linha inteira e não apresente um carrossel parcial quebrado. Se a
   segunda tentativa também falhar:

   ```
   O terceiro candidato do post de 9 de jun continua falhando — o Canva devolveu
   [erro / espaço reservado]. Como devo prosseguir?

     1. Pular — apresentar os outros 2 e seguir
     2. Trocar por um modelo mais simples só neste candidato
     3. Tentar mais uma vez com outra foto
   ```

7. **Apresente os candidatos da linha.** Deixe o carrossel nativo do Cowork
   mostrar o resultado da ferramenta de preenchimento. Abaixo dele, acrescente uma pergunta em texto:

   ```
   Os candidatos de 9 de jun estão prontos — percorra o carrossel acima.
   Qual devo usar no post de 9 de jun?
   ```

   Se o carrossel não aparecer ou uma posição estiver quebrada, incorpore no lugar as
   URLs permanentes dos PNGs exportados na Etapa 4. Alternativa final: um link para
   a URL de edição do design no Canva (`https://www.canva.com/d/{design_id}`).
   Nunca incorpore de novo URLs de `design.canva.ai`.

8. **Pause 30 segundos e passe à próxima linha.**

**Ponto de controle 2.** Cumprido quando o dono escolheu um design por
linha do calendário. Se ele quiser gerar de novo, gere de novo só aquele
candidato.

---

### Fase 4 — Redação dos textos

Para cada linha do calendário, redija o texto. Linhas sociais recebem uma legenda; linhas de
e-mail recebem um e-mail completo.

**Legendas sociais** — Instagram, Facebook, X, LinkedIn:

- Tamanho: adequado ao canal (Instagram ≤ 2,200 caracteres; Facebook ≤ 500
  recomendado; X ≤ 280).
- Estrutura: gancho → um benefício do produto → chamada para ação → 3-5 hashtags (não 30).
- Voz: siga os marcadores de tom do briefing. Se o briefing diz "casual e
  simpático", não escreva texto corporativo.
- Sem enchimento. Nada de "Temos novidades!" nem "É com enorme alegria que anunciamos." Abra
  com o valor.

**Conteúdo de e-mail** — Claude escreve o e-mail inteiro; sem Canva:

- Assunto: ≤ 50 caracteres, específico, sem isca de clique. "Os projetos de primavera estão
  se esgotando" vence "Não perca!"
- Pré-cabeçalho: ≤ 90 caracteres, complementa o assunto sem repeti-lo.
- Corpo: prosa simples, 100-250 palavras. Uma linha de abertura que mereça a leitura →
  1-2 parágrafos de conteúdo → uma única chamada para ação clara → despedida.
- Voz: os mesmos marcadores de tom das redes sociais. Os donos querem que os e-mails soem
  como eles, não como um boletim de modelo pronto.
- Sem referência a imagens. Não escreva "veja a imagem acima". Se o dono quiser
  recursos visuais, ele os acrescenta na ferramenta de e-mail.
- Uma chamada para ação por e-mail. Escolha a ação mais importante e comece por ela.

Apresente as legendas na conversa abaixo de cada linha social. Apresente os e-mails completos
na conversa abaixo de cada linha de e-mail:

```
Assunto: <linha de assunto>
Pré-cabeçalho: <texto do pré-cabeçalho>

<texto do corpo>
```

Para exemplos resolvidos, veja
[referencias/exemplos/campanha-boutique.md](referencias/exemplos/campanha-boutique.md).

**Ponto de controle 3.** "Alguma legenda ou e-mail a reescrever? Aponte a data e
o que mudar." Repita até a aprovação.

---

### Fase 5 — Preparação no HubSpot + entrega dos e-mails

Prepare os posts sociais no HubSpot. O conteúdo de e-mail não é preparado lá: é
mostrado na conversa para o dono copiar para a ferramenta de e-mail. Para a referência dos campos da
API, veja
[referencias/preparar-no-hubspot.md](referencias/preparar-no-hubspot.md).

1. **Crie a campanha.** `POST /marketing/v3/campaigns` com o
   nome da campanha e as datas de início/fim do calendário.

2. **Prepare cada post social.** `POST` na API Social do HubSpot por
   linha `Canva (social)`:
   - `channel`: associe o canal do calendário ao ID da conta do HubSpot
   - `scheduledAt`: data e hora em ISO 8601; confirme que está no futuro antes de
     chamar
   - `content.body`: legenda aprovada
   - `attachments`: URL permanente do PNG exportado do Canva na Fase 3
   - `status`: `SCHEDULED` (nunca `PUBLISHED`)

3. **Confirme a fila.** Chame
   `GET /marketing/v3/social/posts?status=SCHEDULED`, mostre a lista e
   dê um link direto para a tela da campanha no HubSpot.

4. **Mostre o conteúdo dos e-mails para a entrega.** Para cada linha de e-mail, apresente
   na conversa o assunto + pré-cabeçalho + corpo aprovados, agrupados por data de envio. O
   dono copia isso para a ferramenta de e-mail (HubSpot Marketing Email,
   Mailchimp, Gmail ou M365).

**Ponto de controle final.**

```
Seus posts sociais estão agendados no HubSpot: [link]
Eles saem conforme o agendamento — você pode cancelar ou editar qualquer post no HubSpot.

O conteúdo dos e-mails está redigido abaixo — copie cada um para sua ferramenta de e-mail quando
estiver pronto para enviar:

  5 de jun — "Os projetos de primavera estão se esgotando"
  15 de jul — "As janelas de manutenção de verão estão se enchendo"

Algo a mudar antes de terminarmos?
```

Ao lado desse resumo, nunca no lugar dele, apresente a campanha como
artefato HTML no estilo da casa (`../../compartilhado/estilo-do-artefato.md`): o
calendário de publicação como tabela, uma etiqueta de situação por canal em cada linha
(agendado / redigido / entrega) e um painel por linha de post preparado com a
legenda ou o texto de e-mail aprovado e o link do PNG exportado.

**Oferta de encerramento.** Uma linha sobre o que a campanha agora contém e depois o
próximo passo mais relevante com a frase-gatilho, em geral "meu marketing
funciona?" (`ver-pulso-do-crescimento`), quando os posts começarem a sair. Até
outros dois: "faça o conteúdo" (`produzir-conteudo-social`), para o calendário
permanente, ou "meus anúncios" (`gerenciar-anuncios`). No máximo três; nunca repita uma oferta que
o dono recusou nesta sessão.

---

## Pontos de aprovação

- **Nenhuma chamada ao Canva para linhas de e-mail.** Confira de novo a coluna `Caminho` antes de
  toda chamada à API.
- **Nada de publicar.** Todo post do HubSpot é preparado como `SCHEDULED`; o
  dono controla a entrada no ar.
- **Sempre mostre o orçamento de geração antes de começar.** O dono vê a
  contagem total de designs e aprova antes de a Fase 1 começar.
- **Uma linha por vez na Fase 3.** Os candidatos de uma linha disparam em
  paralelo, mas as linhas seguem em sequência com intervalo de 30s: é a proteção
  da cota.
- **No segundo erro de cota, pare e pergunte.** Nunca fique repetindo em ciclo.
- **Sempre exporte para um PNG permanente antes de apresentar.** O sucesso do job
  não significa que o design saiu correto.
- **Nunca incorpore URLs de `design.canva.ai` em mensagens.** Elas expiram.
- **Nunca gere de novo a linha inteira quando um candidato falhar.**
  Só repetição por candidato.
- **Nunca escolha automaticamente um modelo para usuários Pro/Teams.** Sempre confirme.
- **Nunca pule o inventário espaço a espaço.** Modelos com vários espaços mostram
  paisagens genéricas quando algum espaço está vazio.
- **Nunca pule o Ponto de controle 1.** Gerar antes de o calendário ser aprovado
  é a maior fonte de trabalho perdido nesta habilidade.

---

## Referência

- [referencias/api-do-canva.md](referencias/api-do-canva.md) — endpoints da API Canva
  Connect, envio de arquivos, formatos de exportação, equivalentes em MCP
- [referencias/preparar-no-hubspot.md](referencias/preparar-no-hubspot.md) — API Social do
  HubSpot e alternativa em CSV para planos abaixo do Pro
- [referencias/armadilhas.md](referencias/armadilhas.md) — padrões Certo / Errado para
  modos de falha comuns
- [referencias/exemplos/campanha-boutique.md](referencias/exemplos/campanha-boutique.md)
  — exemplos resolvidos completos (social de um só espaço, modelo com vários espaços)

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
