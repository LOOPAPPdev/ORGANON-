# Armadilhas

Modos de falha comuns da habilidade produzir-conteudo-social.

---

## Armadilha: refazer o calendário em vez de estendê-lo

**Por que importa:** o calendário é o artefato durável: é a razão de
isto ser uma operação de conteúdo e não um gerador de campanhas. Quando cada execução começa
de um calendário em branco, o dono aprova de novo datas que já aprovou, e
posts agendados no mês passado são duplicados ou descartados sem aviso.

### ✗ Errado

```
Dono: "Me dê mais um mês de posts."
→ Montar um calendário novo de 30 dias do zero.
→ Duas linhas colidem com posts já agendados no HubSpot.
```

### ✓ Certo

```
Abra primeiro o calendário existente e relate:
  Publicados desde a última execução: 6 posts (2 de jun – 24 de jun)
  Ainda agendados:                    4 posts (até 6 de jul)
  Lacuna começa em:                   7 de jul

"Vou estender a partir de 7 de jul. A mesma cadência, três por semana?"
```

---

## Armadilha: escrever uma legenda antes de ler o perfil de voz

**Por que importa:** a fidelidade da voz é a barreira de adoção declarada desta
habilidade. Os donos não a abandonam porque os gráficos estão errados; abandonam
porque a legenda soa como uma conta de marca e não como eles. O
perfil compartilhado existe para que uma correção feita uma vez valha em toda habilidade.

### ✗ Errado

Redigir 12 legendas no registro geral do setor do dono, apresentá-las e
reescrever as 12 depois que o dono diz "isto não soa como eu."

### ✓ Certo

Leia `../../../compartilhado/perfil-de-voz.md` primeiro. Ancore-se no que ele nunca faz antes de
cada legenda, não só da primeira. Se não houver perfil, construa um a partir dos
próprios posts dele e confirme-o antes de redigir em volume.

---

## Armadilha: repetir de memória um preço do Shopify

**Por que importa:** um preço errado em um post público não pode ser corrigido discretamente
depois que cem pessoas o viram. Preços mudam entre sessões, e o
calendário tem vida longa, então um número trazido de uma execução anterior está
quase sempre vencido.

### ✗ Errado

"O mini-split custava USD 2,400 da última vez que postamos — vou usar isso de novo."

### ✓ Certo

Leia `variants[].price` de novo em todo post que cite um número. Se o
conector não devolver um, diga que o preço não está disponível e pergunte. Só afirme
"de X por Y" quando `compare_at_price` existir e for mesmo maior.

---

## Armadilha: gerar QUALQUER design no Canva para uma linha de e-mail

**Por que importa:** o Canva está totalmente fora do escopo no caminho do e-mail.
O preenchimento automático de modelos de e-mail do Canva produz gráficos genéricos (paisagens de
banco de imagens, retângulos vazios) nos blocos da grade de serviços, e as miniaturas das variações
não aparecem na conversa. Os e-mails desta habilidade são
só texto, ponto final. Gerar um design de e-mail no Canva, mesmo um só,
quebra essa regra.

### ✗ Errado

```
O calendário tem 6 linhas sociais + 2 linhas de e-mail.
→ A Etapa 6 gera 6 designs sociais + 2 designs de e-mail.
→ Os designs de e-mail saem com blocos de serviço genéricos.
```

Ou qualquer variação: "Vou gerar o modelo de e-mail só para você ter uma
referência visual", "Achei um modelo de e-mail que pode servir, quer
ver a prévia?", "Aqui está um design do Canva para o e-mail de 5 de jun…": todas
proibidas.

### ✓ Certo

```
Etapa 2: calendário montado com a coluna Caminho.
  - 6 linhas marcadas como Canva (social)
  - 2 linhas marcadas como Só texto (sem Canva)
Etapa 6: gera exatamente 6 designs no Canva. As linhas de e-mail não são passadas
         a nenhum endpoint do Canva.
Etapa 8: redige 6 legendas sociais + 2 e-mails completos (assunto + pré-cabeçalho +
         corpo) em texto simples.
Etapa 9: prepara 6 posts sociais. Mostra 2 e-mails na conversa para o dono
         copiar para a ferramenta de e-mail.
```

Se o dono pedir explicitamente um design de e-mail no Canva ("você consegue fazer
uma versão no Canva do e-mail de 5 de jun?"), redirecione: "Esta habilidade mantém os e-mails
só em texto porque o caminho de e-mail do Canva produz gráficos genéricos.
Se você quer um e-mail desenhado no Canva, monte-o direto no Canva e eu
ajudo a escrever o texto aqui."

---

## Armadilha: gerar sem um plano de orçamento

**Por que importa:** o Canva limita o uso da API a 100 requisições/minuto por token,
e cada design custa ~5 chamadas (preenchimento + exportação + consultas). Uma campanha de 10
linhas com 4 candidatos por linha gera 40 designs e ~200 chamadas de
API, e a conta piora com o paralelismo. Sem um orçamento
prévio, o dono bate na cota no meio da campanha sem um caminho claro de recuperação
e com quatro posts já gerados parados sem uso.

### ✗ Errado

```
Calendário aprovado → disparar na hora 4 candidatos × 8 linhas em paralelo
→ ~160 chamadas de API em 90 segundos → RATE_LIMIT_EXCEEDED no post 5 → repetir
em ciclo → dono bloqueado.
```

### ✓ Certo

```
Etapa 4: "8 linhas do Canva × 3 candidatos = 24 designs, ~120 chamadas de API.
Prossigo com o padrão de 3 candidatos por linha?"

Etapa 6: os 3 candidatos da linha 1 disparam em paralelo → pausa de 30s → linha 2 →
pausa de 30s → linha 3 → … termina a ~12 designs/minuto, bem abaixo da
cota.

Se mesmo assim bater na cota: pare, mostre o progresso, pergunte ao dono
se prefere passar a um candidato só, pausar uma hora ou seguir para as
legendas com o que está pronto.
```

---

## Armadilha: pular o Ponto de controle 1 (aprovação do calendário) antes de gerar peças

**Por que importa:** gerar 10 ou mais designs no Canva consome chamadas de API, tempo e
atenção do usuário. Se o calendário tiver datas erradas, canais errados ou se o
dono mudar de ideia sobre um tema, todo esse trabalho é descartado. O
ponto de controle do calendário é o lugar mais barato para pegar um desalinhamento.

### ✗ Errado

Receber o briefing → começar na hora a chamar `POST /autofills` para os 12
posts → apresentar os designs antes de o dono concordar com o cronograma.

Dono: "Ah, espera, eu não queria nenhum post na semana do dia 15, vou estar viajando."

### ✓ Certo

Apresente primeiro a tabela do calendário. Espere um "pode seguir" explícito antes de abrir
uma única chamada à API do Canva.

---

## Armadilha: o modelo tem mais espaços de imagem do que as fotos que o briefing fornece

**Por que importa:** modelos sociais com várias imagens (carrosséis do Instagram,
grades de produtos) podem ter 3 ou mais espaços de imagem. Quando o briefing traz 1 foto
e o modelo exige 3, os espaços não preenchidos mostram em silêncio a paisagem de banco de
imagens do Canva: nuvens genéricas e colinas verdes onde deveriam estar as fotos
do produto. O design parece "completo" até o dono abri-lo.

(Nota: linhas de e-mail pulam o Canva por inteiro nesta habilidade; veja a Etapa 2 do SKILL.md.
Esta armadilha vale só para modelos sociais com vários espaços de imagem.)

### ✗ Errado

Montar o manifesto com uma linha por design ("Carrossel — precisa de Hero_Image").
Enviar a única foto. Gerar. O carrossel sai com o slide 1 preenchido
e os slides 2-3 mostrando paisagens genéricas idênticas.

### ✓ Certo

Monte o manifesto espaço a espaço. Mostre a lacuna de forma explícita:

```
O modelo "3-product carousel" tem 3 espaços de imagem. O briefing me deu
1 foto. Como devo preencher os outros 2?

1. Reutilizar a mesma foto nos 3 espaços
2. Eu envio mais 2 fotos
3. Escolher um modelo de uma imagem só
```

Espere a escolha do dono antes de gerar. Não deixe sair gráficos
genéricos.

---

## Armadilha: confiar em `status: success` sem exportar e verificar visualmente

**Por que importa:** um job de preenchimento bem-sucedido significa que o Canva aceitou a
requisição e produziu um design, não que o design contém as imagens
certas. Se um `asset_id` estava vazio, vencido ou com o tipo errado, o job ainda
devolve `status: success` e o design sai com gráficos genéricos
padrão. O único jeito de saber é olhar o resultado.

### ✗ Errado

```
Situação do job: success ✓
result.design.id: presente ✓
→ Apresentar ao dono
```

Resultado: o dono abre o carrossel e vê paisagens de banco de imagens em 3 de
4 designs.

### ✓ Certo

Depois que o job tiver sucesso, exporte cada design para um PNG permanente por
`POST /exports` (ou `export-design` no MCP). Olhe cada PNG e confirme que ele
contém materiais reais: não a paisagem padrão do Canva, não retângulos cinza,
não texto lorem ipsum. Só apresente ao dono depois que a verificação visual
passar.

---

## Armadilha: um design de um lote não aparece

**Por que importa:** quando 1 de 4 designs de um lote falha (erro no job, URL de prévia
expirada, espaço genérico) e você apresenta o carrossel parcial
mesmo assim, o dono vê três designs reais e um retângulo cinza com "Show
Image". Ele perde a confiança no resto do carrossel, embora esteja tudo
certo.

### ✗ Errado

```
Os designs da semana 1 estão prontos:
[Opção A — prévia real]
[Opção B — prévia real]
[Opção C — prévia real]
[Opção D — espaço com "Show Image"]
Qual devo usar?
```

### ✓ Certo

Quando detectar o design quebrado na verificação da Etapa 6, gere de novo só
aquele design com o asset_id correto. Exporte e verifique outra vez. Só
apresente quando os quatro designs do lote tiverem prévias permanentes e
verificadas. Se a segunda tentativa também falhar, pergunte ao dono se quer pular,
trocar o modelo ou tentar outra foto.

---

## Armadilha: gerar peças sem confirmar que todos os campos de preenchimento têm valor

**Por que importa:** o preenchimento automático do Canva mostra em silêncio espaços vazios quando falta o
valor de um campo ou o `asset_id` citado não existe. O resultado
é um modelo de aparência profissional com retângulos brancos vazios onde deveriam estar a
foto do produto e o título.

### ✗ Errado

Montar o calendário → disparar na hora todos os `POST /autofills` em paralelo → metade
dos designs volta com espaços de imagem vazios porque as fotos do produto
não foram enviadas antes.

### ✓ Certo

Monte o calendário → inventarie todo campo de preenchimento, espaço a espaço → envie as imagens de
produto que faltam → confirme com o dono os valores de todos os campos → só então gere os designs
em paralelo, com todo campo já preenchido.

---

## Armadilha: passar valores inválidos a campos de imagem do preenchimento automático

**Por que importa:** quando um campo de imagem recebe uma string vazia, um
caminho de arquivo, uma URL ou um `asset_id` vencido/inválido, o Canva não dá erro: ele
mostra em silêncio o gráfico genérico padrão do modelo (por exemplo, uma paisagem
genérica com nuvens e colinas). O design parece "pronto", mas a imagem
principal é de banco de imagens, não a foto do produto do dono.

### ✗ Errado

Enviar a foto do produto → não esperar o job de envio terminar → passar o
`job_id` (não o `asset.id`) nos dados do preenchimento → o design sai com
uma paisagem genérica no lugar da foto do produto.

### ✓ Certo

Envie a foto do produto por `POST /v1/asset-uploads` → consulte
`GET /v1/asset-uploads/{job_id}` até `status == "success"` → extraia
`asset.id` da resposta → passe esse ID exato no campo de imagem do
preenchimento. Verifique que todo campo de imagem tem um `asset.id` confirmado antes de chamar
`POST /autofills`.

---

## Armadilha: incorporar em markdown as URLs de miniatura da CDN do Canva

**Por que importa:** a resposta do preenchimento do Canva devolve URLs de CDN autenticadas e de vida
curta, em `design.canva.ai`. Elas expiram em minutos.
Se Claude as incorporar como imagens de markdown (`![](design.canva.ai/...)`), elas
aparecem como espaços quebrados com "Show Image" quando a mensagem é exibida.

### ✗ Errado

Gerar 8 designs → incorporar à mão cada URL de miniatura da CDN na resposta
como `![Hero 1](https://design.canva.ai/xxx)` → todas as imagens aparecem como espaços
cinza quebrados porque as URLs expiraram antes da exibição.

### ✓ Certo

Ou deixe o carrossel nativo do Cowork mostrar o resultado da ferramenta automaticamente,
ou exporte cada design por `POST /exports` e incorpore a URL de exportação
**permanente**. Como alternativa final, use um link para a URL permanente de edição do design
(`https://www.canva.com/d/{design_id}`). Nunca incorpore de novo URLs de
`design.canva.ai`.

---

## Armadilha: listar os designs um a um, como blocos de imagem separados

**Por que importa:** quando Claude lista cada design como um bloco separado
("Destaque 1 / [imagem] / Destaque 2 / [imagem]"), as imagens aparecem como espaços
cinza quebrados com "Show Image". Apresentar todos os designs juntos em um
único lote agrupado aciona o carrossel lado a lado do Cowork, que
aparece corretamente.

### ✗ Errado

```
Destaque 1 — Portfólio de vários imóveis
[Show Image]
Ver no Canva: https://canva.com/d/xxx

Destaque 2 — Estudo de caso do mercado litorâneo
[Show Image]
Ver no Canva: https://canva.com/d/yyy
```

### ✓ Certo

Apresente todos os designs em uma só resposta agrupada, para que apareçam como um
carrossel lado a lado. Abaixo do carrossel, acrescente uma única pergunta:

```
Aqui estão 4 designs de destaque para a semana 1. Percorra o carrossel
acima e me diga qual manter.
```

---

## Armadilha: gerar designs em sequência em vez de em paralelo

**Por que importa:** gerar um design por vez faz o dono esperar
N idas e voltas em vez de uma. Dispare de uma vez todas as requisições de geração de um
lote e apresente a escolha depois que todos os jobs terminarem.

### ✗ Errado

Gerar o design 1 → esperar → mostrar → gerar o design 2 → esperar → mostrar →
… × 8 designs. O dono assiste a um conta-gotas por 10 minutos.

### ✓ Certo

Dispare de uma vez todos os designs do lote atual → consulte todos os jobs ao mesmo tempo →
quando todos terminarem, exporte cada um → verifique visualmente → só então apresente.

---

## Armadilha: escolher automaticamente um modelo de marca para usuários Pro/Teams

**Por que importa:** usuários Pro/Teams não têm acesso à API de modelos de marca. Se
Claude adivinhar um modelo pelo nome e gerar com o errado, o dono
recebe designs com cores/fontes erradas e precisa refazer o trabalho no Canva
à mão.

### ✗ Errado

```
Achei o modelo "Square Post - Blue". Vou usá-lo em todos os posts do feed.
```
…seguido de 8 designs em azul quando a marca é verde.

### ✓ Certo

```
Achei 3 modelos na sua biblioteca do Canva que podem servir para posts do feed:
1. Square Post - Blue  (última edição em março de 2026)
2. Summer Promo - Green  (última edição em abril de 2026)
3. Product Feature Card  (última edição em jan de 2026)

Qual devo usar?
```

---

## Armadilha: a voz da legenda se desvia ao longo de um calendário longo

**Por que importa:** ao redigir 12–20 legendas de uma vez, o tom tende
a se desviar: as primeiras legendas seguem os marcadores de voz do briefing, as últimas escorregam
para texto genérico de marketing. Os donos percebem na hora.

### ✗ Errado

Post 1: "Nossas velas feitas à mão são o presente perfeito de verão 🌿" (corresponde ao briefing: "caloroso, em tom de conversa")  
Post 10: "Eleve o seu ambiente com nossa coleção de fragrâncias artesanais." (desvio corporativo)

### ✓ Certo

Antes de redigir, ancore-se em 2–3 marcadores de voz do briefing (por exemplo, "casual,
simpático, usa humor leve"). Releia a primeira legenda redigida antes de escrever
cada nova. Se o dono apontar uma diferença de voz em alguma legenda, releia essa
legenda e marque-a como ponto de recalibração para os rascunhos restantes.

---

## Armadilha: preparar posts no HubSpot sem verificar se `scheduledAt` está no futuro

**Por que importa:** o HubSpot rejeita posts com `scheduledAt` no passado com
um erro de validação. Se o calendário foi montado em uma data anterior e o
dono só está preparando agora, algumas datas podem ter passado.

### ✗ Errado

Montar o calendário em 1º de abril para posts de junho → o dono aprova em 15 de maio → tentar
preparar sem verificar → o post de "30 de abril 10:00 AM" devolve 400.

### ✓ Certo

Antes de chamar `POST /social/posts`, compare cada `scheduledAt` com o
horário UTC atual. Se a data de algum post já passou, mostre: "O post agendado
para 30 de abril já passou. Devo pular ou reagendar para a próxima
semana?"
