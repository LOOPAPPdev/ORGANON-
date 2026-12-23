# Dados de produtos do Shopify no conteúdo

Quando o Shopify está conectado, fotos, títulos, descrições e preços de produtos
entram direto nos campos do design e nas legendas. Isso elimina os dois passos em que
os donos desistem: procurar uma foto e redigitar um preço que depois sai
errado.

---

## O que puxar

Leia os produtos e as variantes. Os campos que importam:

| Campo do Shopify | Usado para |
|---|---|
| `title` | Espaço do título, assunto da legenda |
| `body_html` | Fonte da linha de benefício; retire as tags, nunca cole HTML bruto |
| `images[].src` | Espaços de imagem do design |
| `variants[].price` | Preço na legenda ou em um espaço de preço |
| `variants[].compare_at_price` | Única fonte para uma alegação "de / por" |
| `variants[].inventory_quantity` | Se vale a pena destacar o produto |
| `tags`, `product_type` | Agrupar produtos em um tema |

---

## Transformar um produto em post

1. **Escolha produtos que valham um post.** Pule tudo que estiver em falta ou com
   estoque pequeno demais para sobreviver ao sucesso do post. Um produto esgotado
   em destaque na terça é uma reclamação de cliente na quarta.
2. **Leve a imagem ao Canva.** Envie a partir da URL de imagem do Shopify, consulte o
   job de envio até o sucesso e registre o ID de material devolvido. Esse ID é o
   único valor que um campo de imagem do preenchimento aceita.
3. **Escreva a linha de benefício a partir da descrição, não com ela.** Descrições de
   produto são escritas para uma página de produto, não para um feed. Tire a única
   coisa concreta e deixe o resto.
4. **Leve o preço sem alteração.** Copie o número da resposta da
   API. Não arredonde, não converta nem deduza um preço promocional.

---

## Regras de preço e de alegação

Um preço errado em um post público é o erro mais caro que esta habilidade pode
cometer. O dono não consegue corrigi-lo discretamente depois que cem pessoas o viram.

- Só declare um preço que o conector de fato devolveu.
- Só diga "de X por Y" quando `compare_at_price` existir e for maior do que
  `price`. Nunca calcule uma porcentagem de desconto que o Shopify não indicou.
- Nunca escreva "estoque limitado" ou "quase acabando", a menos que o número do estoque
  sustente isso.
- Se faltar um preço, diga isso e pergunte. Não recorra ao último preço
  visto em uma sessão anterior: preços mudam e o calendário tem vida longa.

---

## Vários produtos em um design

Grades de produtos e carrosséis têm um espaço de imagem por produto. Liste-os
um a um e associe cada um a um produto específico antes de gerar:

```
Espaço Product1_Image → "18k BTU Mini-Split"  → asset_id confirmado
Espaço Product2_Image → "Smart Thermostat"    → asset_id confirmado
Espaço Product3_Image → —                     → FALTA, perguntar ao dono
```

Nunca preencha um espaço com uma foto repetida sem perguntar. Três blocos idênticos
em uma grade de "três produtos" parecem um erro, porque são.

---

## Sem o Shopify

A alternativa é a pasta de fotos do dono mais o que o briefing disser. É
um caminho completo: só custa um envio e um preço digitado, e o preço
então precisa ser confirmado em voz alta antes de qualquer publicação.
