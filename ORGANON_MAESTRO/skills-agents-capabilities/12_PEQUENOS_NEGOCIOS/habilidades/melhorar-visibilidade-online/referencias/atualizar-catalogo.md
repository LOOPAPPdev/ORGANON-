# Atualização do catálogo

O trabalho em massa de produtos para lojas. Pontue todo produto, reescreva os piores, aplique em lotes aprovados.

Shopify e Wix são os caminhos conectados. O Wix expõe uma API completa de leitura e gravação do site, então uma atualização
em massa do catálogo e do site se aplica direto lá, do mesmo jeito que no Shopify: a
pontuação, a ordenação por receita e os pontos de aprovação por lote abaixo são idênticos nos dois.

Sem nenhum dos dois, trabalhe com uma exportação de produtos em CSV e devolva um CSV corrigido para importação:
a pontuação e a reescrita são idênticas de novo.

---

## O que é pontuado

Quatro campos por produto, cada um aprovado ou reprovado com um motivo.

| Campo | Passa quando |
|---|---|
| Título | Diz o que é o produto em termos simples. Não um SKU solto, não uma pilha de palavras-chave. Menos de cerca de 70 caracteres |
| Descrição | Responde o que é, em que serve, o que vem incluído e o que o torna diferente. Pelo menos algumas frases de verdade |
| Texto alternativo da imagem | Presente em toda imagem e descreve a imagem. Não o título do produto copiado |
| Título e descrição de SEO | Presentes, únicos, abaixo dos limites de tamanho, diferentes do título do produto |

Uma quinta verificação que vale rodar: **descrições duplicadas**. Lojas costumam ter o mesmo parágrafo em quarenta produtos. Sinalize os grupos.

---

## A pontuação

Rode primeiro no catálogo inteiro, antes de escrever qualquer coisa. O dono precisa ver o tamanho do problema.

```
Varredura do catálogo — 412 produtos

Sem descrição de SEO                      318   77%
Texto alternativo ausente ou duplicado    287   70%
Descrição com menos de 40 palavras        201   49%
Texto de descrição duplicado               94   23%  (11 grupos)
Título é um SKU solto                      38    9%

Totalmente completos                       41   10%

Piores 25 por receita: 19 não têm campos de SEO e 22 não têm texto alternativo. São
os que estão perdendo dinheiro, então vão primeiro.
```

**Ordene por receita, não por pontuação.** Corrigir um produto que vende uma unidade por ano desperdiça a atenção de aprovação do dono. Ordene por unidades vendidas ou receita nos últimos 90 dias e comece pelo topo. Diga que é isso que está fazendo.

---

## Reescrever

Leia [o perfil de voz compartilhado](../../../compartilhado/perfil-de-voz.md). O texto de produto leva a voz da loja tanto quanto o e-mail.

**Títulos.** O que é, depois o detalhe que distingue. Marca, modelo, tamanho e material onde importam para quem compra.

```
Errado:  HVAC-FLT-2025-B
Errado:  Melhor Filtro de Ar Premium Alta Qualidade Aquecedor Ar HVAC MERV 13 Barato
Certo:   Filtro plissado MERV 13 para aquecedor — 20x25x1, pacote com 6
```

**Descrições.** A primeira frase diz o que é e para quem é. Depois os detalhes: dimensões, compatibilidade, o que vem na caixa, quanto dura. Depois o que de fato distinguir.

```
Filtro plissado MERV 13 para retornos padrão 20x25x1 de aquecedor e ar-condicionado. Retém
pólen, poeira, pelos de animais e partículas de fumaça de até 0.3 mícron — o
grau que a maioria das pessoas com alergia quer. Seis filtros, cerca de um ano de uso
na troca recomendada de 60 dias. Serve na maioria dos sistemas residenciais feitos
depois de 1995; meça seu filtro atual antes de pedir.
```

**Texto alternativo.** Descreva a imagem para alguém que não pode vê-la. É primeiro um requisito de acessibilidade e só depois um benefício de busca.

```
Errado:  filtro MERV 13 comprar online melhor preço
Certo:   Filtro de aquecedor branco plissado, vista frontal, com o tamanho 20x25x1
         impresso na moldura de papelão
```

**Nunca invente fatos de produto.** Dimensões, materiais, compatibilidade, certificações e país de origem vêm dos dados existentes do produto ou do dono. Quando faltarem, escreva sem eles e sinalize ("falta a lista de compatibilidade de 14 produtos") em vez de adivinhar. Uma alegação errada de compatibilidade gera devoluções.

---

## Aprovação por lote

**Lotes de 20 a 25. Todo lote recebe o próprio sim.** Um padrão de reescrita que parecia bom em três amostras e está errado em 400 produtos é uma tarde muito longa de desfazer.

Antes do primeiro lote, mostre três exemplos completos de antes e depois e obtenha acordo sobre o padrão. Corrigir a abordagem em três produtos não custa nada.

```
Lote 3 de 17 — produtos 51-75, ordenados pela receita de 90 dias

Mudando:      25 títulos, 25 descrições, 61 textos alternativos, 25 descrições de SEO
Amostra:      <3 pares completos de antes e depois>
Sem mexer em: preços, estoque, variantes, coleções, situação de publicação
Reversível:   Sim — valores originais salvos em catalog-backup-2026-07-27.csv

Aplico estes 25?
```

Regras que mantêm isto seguro:

- **Salve os originais antes da primeira gravação.** Um CSV dos valores atuais, sempre, sem exceção.
- **Nunca mexa em preço, estoque, variantes ou situação de publicação.** Esta habilidade edita como os produtos são descritos. Nada mais.
- **Pare na primeira surpresa.** Se uma gravação der erro ou um campo voltar diferente do que foi enviado, pare a execução e relate em vez de seguir pelos lotes restantes.
- **Relate por lote.** Aplicados, pulados, com falha, com os nomes dos produtos.

---

## Dados estruturados para produtos

Quando as descrições estiverem limpas, acrescente o schema `Product` com `Offer`. A maioria das plataformas de loja o gera: verifique o que já existe antes de acrescentar um segundo bloco conflitante.

Marque só o que é verdadeiro e visível: preço, disponibilidade, marca, SKU e notas que vêm de avaliações reais na página.

---

## Sem Shopify nem Wix

Peça a exportação de produtos (a maioria das plataformas tem uma) e devolva um arquivo corrigido para importação.

Diga o caminho com clareza: "Exporte seus produtos para CSV, me mande o arquivo, e eu devolvo uma versão com títulos, descrições, texto alternativo e campos de SEO reescritos. Você importa e confere os primeiros antes de deixar rodar."

A mesma pontuação, a mesma ordenação por receita, os mesmos lotes na revisão. A única diferença é que o dono clica em importar.
