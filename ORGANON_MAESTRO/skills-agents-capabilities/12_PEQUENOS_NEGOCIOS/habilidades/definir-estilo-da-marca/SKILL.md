---
name: definir-estilo-da-marca
description: >
  Define e atualiza a aparência da marca do dono e as preferências de entrega, que toda
  página e todo documento do plugin seguem depois automaticamente. Captura a marca a
  partir de um link do site ou de uma descrição em palavras simples, nunca de código
  hexadecimal, seletor de cores ou upload. Mostra uma prévia em uma página de exemplo,
  pergunta como o dono quer receber os resultados (artefatos visuais, documentos Word,
  markdown, páginas do Notion, Canva Docs ou o melhor para cada habilidade) e salva tudo
  no perfil do negócio. Roda dentro de configurar-pequeno-negocio na primeira configuração
  e, depois, sozinha. Use quando o dono disser "atualize minha marca", "mudamos a marca",
  "troque minhas cores", "deixe os relatórios com a nossa cara nova", "mude o jeito de me
  entregar relatórios", "prefiro documentos Word" ou qualquer coisa sobre a aparência ou o
  formato do que o plugin entrega.
---

# Estilo da marca

Um só lugar onde o dono controla como tudo aparece e como tudo é
entregue. Definido uma vez na configuração, mudado a qualquer momento com uma
frase.

## Etapa 1 — Mostrar o que está definido agora

Leia o bloco `## Business context`. Se Brand colors, Logo ou Output
preference existirem, repita-os antes em palavras simples: "Hoje suas páginas
usam verde-escuro e creme com seu logo de folha, e você recebe páginas visuais.
O que vai mudar?" Um dono que atualiza uma coisa não deve responder de novo ao resto.

Se nada estiver salvo ainda (primeira execução, em geral dentro de `configurar-pequeno-negocio`), vá
direto à captura.

## Etapa 2 — Capturar a marca, sem esforço

Dois caminhos, ambos quase sem custo para o dono:

- **Um link do site.** Busque o site (WebFetch) e tire a URL do logo, as
  cores principais da marca (do CSS, do tema ou da imagem de prévia social) e o
  slogan. O dono só cola o link. Orientação em
  [`../configurar-pequeno-negocio/referencias/pesquisa-do-site.md`](../configurar-pequeno-negocio/referencias/pesquisa-do-site.md).
- **Uma descrição em palavras simples.** "Verde-floresta e creme", "azul-marinho e cinza
  quente", "como um escritório de advocacia moderno". Traduza as palavras em cores reais
  você mesmo.

**Nunca peça códigos hexadecimais, seletores de cores ou envio de arquivos.** A marca custa
um link colado ou uma frase falada, nada mais. "Pular" é sempre uma
resposta e significa o padrão limpo da casa.

## Etapa 3 — Mostrar uma prévia antes de salvar

Apresente uma pequena página de amostra como artefato HTML no estilo da casa
(`../../compartilhado/estilo-do-artefato.md`) com a marca candidata aplicada (um
título, um bloco de número, uma tabela curta, uma etiqueta de situação), para que o dono veja a
aparência em componentes reais, não em uma amostra de cor. Faça uma pergunta: "Combina?"

Se ele ajustar ("verde mais escuro", "menos creme"), aplique e mostre a prévia de novo. Esta
repetição é barata; uma marca errada em toda página futura não é.

## Etapa 4 — Perguntar como as entregas devem chegar

A escolha entre seis opções, como múltipla escolha (pule se o dono só veio
mudar cores e a preferência já está salva):

1. **Artefatos visuais** — páginas com estilo vistas aqui mesmo (o padrão)
2. **Documentos Word** — arquivos DOCX para baixar
3. **Markdown** — arquivos .md simples para baixar
4. **Notion** — páginas criadas no espaço do Notion dele (precisa do conector do Notion; pergunte onde no espaço elas devem ficar)
5. **Canva** — Canva Docs criados na conta do Canva dele (precisa do conector do Canva; se estiver conectado, rode `list-brand-kits` e pergunte uma vez qual kit de marca aplicar, ou nenhum; se não, a primeira habilidade que entregar no Canva pergunta)
6. **O melhor para a habilidade** — cada habilidade escolhe o que serve ao seu trabalho

Guarde a resposta literalmente como um destes valores: `visual artifacts`, `docx`, `md`,
`notion`, `canva`, `best for skill`. Se ele escolher Notion ou Canva e esse
conector não estiver conectado, guarde mesmo assim, diga que as entregas usam
artefatos visuais até ele ser conectado e ofereça ajuda para conectá-lo.

## Etapa 5 — Salvar, com aprovação

Mostre o que será guardado (Website, Brand colors, Logo, Output preference
e Canva brand kit, com nome e id, quando a preferência for Canva) e espere
o sim. Depois atualize só esses campos no
bloco `## Business context`, usando os nomes exatos de campo em
[`../configurar-pequeno-negocio/referencias/lista-de-configuracao.md`](../configurar-pequeno-negocio/referencias/lista-de-configuracao.md).
Nunca toque nos outros campos e nunca sobrescreva em silêncio.

Encerre com o efeito, não com a mecânica: "Pronto: toda página e todo documento
daqui em diante usam a nova aparência."

## O que não fazer

- **Não peça códigos hexadecimais, seletores nem envios.** Um link ou uma
  frase, sempre.
- **Não refaça a entrevista inteira.** Esta habilidade muda aparência e
  entrega, nada mais: um dono que diz "atualize minha marca" não está
  pedindo a configuração inicial de novo.
- **Não salve sem a prévia e sem o sim.** Uma marca aplicada a toda
  página futura merece uma confirmação.
- **Não mude o estilo de entregas antigas.** A mudança vale daqui em diante;
  nunca afirme que documentos passados foram atualizados.

## Depois da atualização

Uma linha sobre o que mudou. O próximo passo natural é ver funcionando: ofereça
"resumo de segunda" (`/resumir-a-semana`) ou "como está o negócio?"
(`ver-pulso-do-negocio`), para que a primeira página com a marca chegue na hora. Nunca mais
de três ofertas; nunca repita uma recusada nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
