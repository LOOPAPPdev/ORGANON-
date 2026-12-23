---
name: criar-agente
description: >
  Transforma uma tarefa que o dono repete à mão em uma habilidade com nome, reutilizável,
  que ele chama pelo nome ou agenda. Observa o dono fazer uma vez ou ouve a descrição,
  descobre o que varia e o que é fixo, escreve a habilidade com pontos de aprovação nos
  lugares certos, registra no roteador e compartilha com a equipe. É assim que um negócio
  ganha um fluxo de trabalho que ninguém entregou pronto. Use sempre que o dono descrever
  algo repetitivo que gostaria de automatizar, inclusive "faço isto toda semana", "você
  consegue lembrar como se faz isto", "transforme isto em algo que eu só preciso pedir",
  "crie um agente para mim", "automatize isto", "transforme isto em um fluxo" ou "quero
  que isto aconteça toda segunda". Use quando ele descrever uma rotina, mesmo sem pedir
  automação.
---

# Criar agente

Transforme algo que o dono faz toda semana em algo que ele pede pelo nome.

É isto que evita que o plugin tenha de trazer o fluxo de trabalho de todos os setores. Nenhum catálogo cobre a rotina de licenças de um empreiteiro de fossas sépticas ou a conciliação de comissões de uma corretora de seguros. Esses donos podem criar os seus.

## Etapa 1 — Ver acontecer, ou ouvir a descrição

Dois pontos de partida, e o primeiro é muito melhor.

**Melhor: ele acabou de fazer nesta conversa.** Se o dono percorreu a tarefa com você (puxou os arquivos, tomou as decisões, corrigiu você duas vezes), essa transcrição é a especificação. Extraia dela em vez de entrevistá-lo de novo. As correções que ele fez são a parte mais valiosa, porque trazem um julgamento que o dono nunca pensaria em declarar.

**Senão: ele descreve.** Peça que percorra a última vez em que fez a tarefa, de forma concreta. Detalhes reais vencem uma descrição abstrata sempre: "na terça passada puxei o arquivo da seguradora, comparei com o que tínhamos lançado e cobrei seis divergências" diz mais do que "eu concilio comissões".

Leia `referencias/captura-da-rotina.md` para saber como obter um quadro completo sem interrogatório.

## Etapa 2 — Separar o que varia do que é fixo

Esta é toda a arte da etapa. Uma habilidade que grava os detalhes da terça passada só funciona na terça passada.

Para cada parte da tarefa, decida:

- **Fixo** — a sequência, as fontes, o formato de saída, as regras
- **Varia** — datas, nomes, valores, qual arquivo, qual cliente
- **Julgamento** — as partes em que o dono decide, que viram pontos de aprovação

As correções que o dono fez ao percorrer a tarefa costumam marcar os pontos de julgamento. Quando alguém diz "não, essa não; pulamos tudo abaixo de USD 50", isso é uma regra. Quando diz "hum, depende", isso é um ponto de aprovação.

## Etapa 3 — Achar os pontos de aprovação

Toda etapa que envia, gasta, publica ou exclui precisa de aprovação. E também toda etapa em que o dono hesitou.

Não peça aprovação para tudo: uma habilidade que pede permissão nove vezes é pior do que fazer à mão. Peça para o que tem consequência e para o ambíguo, e deixe o resto rodar.

Leia `referencias/escrever-habilidade.md` para saber onde ficam os pontos de aprovação e como redigi-los.

## Etapa 4 — Escrever

Produza uma habilidade de verdade, no mesmo formato de tudo o mais neste plugin: um `SKILL.md` com frontmatter e etapas numeradas, mais uma pasta `referencias/` se o detalhe justificar.

Requisitos que ela deve cumprir, iguais aos de toda habilidade entregue:

- Nome e pasta iguais, em minúsculas com hífens
- A descrição diz o que ela faz **e** quando acioná-la, em terceira pessoa
- Uma alternativa real para quando falta um conector
- Pontos de aprovação em tudo que tem consequência
- Nunca inventa um número; dado que falta é relatado como faltante

**Escreva nos termos do dono, não em linguagem genérica de negócios.** Se ele chama de "o arquivo da seguradora", a habilidade diz arquivo da seguradora. Uma habilidade cheia de vocabulário estranho é uma que ele não vai confiar em deixar rodar sozinha.

## Etapa 5 — Testar em um caso real, antes que ele dependa dela

Rode a nova habilidade em um caso cuja resposta o dono já conhece, de preferência exatamente o que ele percorreu. Mostre o resultado ao lado do que ele obteve à mão.

Esta é a etapa que decide se a habilidade será usada. Um dono que a viu reproduzir um resultado sabidamente certo vai agendá-la. Um que não viu vai rodá-la à mão e conferir toda vez, o que não economiza nada.

Se não bater, corrija a habilidade e rode de novo. Não peça ao dono que aceite um quase acerto.

## Etapa 6 — Registrar e definir a recorrência

Acrescente-a a `roteador-pequenos-negocios`, para que pedidos em linguagem comum cheguem a ela, e registre as frases-gatilho que o dono realmente usa.

Se for uma tarefa recorrente, ofereça agendá-la. O agendamento é o que converte "uma habilidade que eu poderia rodar" em "algo que acontece sem mim", que é o resultado que ele queria.

## Etapa 7 — Compartilhar, com aprovação

Ofereça compartilhar com a equipe. Diga o que compartilhar significa: quem recebe, que dados ela alcança e o que pode fazer sem supervisão.

**Seja específico sobre o risco quando uma habilidade envia, gasta ou grava.** Uma habilidade que envia e-mails a clientes, rodando para alguém que não a criou e não conhece suas premissas, é um perigo real. Recomende só rascunho para habilidades compartilhadas que enviam qualquer coisa.

## O que não fazer

- **Não entreviste de novo sobre uma tarefa que acabou de ser percorrida.** A transcrição é a especificação.
- **Não grave o exemplo no código.** Nomes, datas e valores variam; a sequência não.
- **Não peça aprovação em toda etapa.** Nove aprovações é pior do que fazer à mão.
- **Não pule o teste.** Uma habilidade não testada é conferida à mão para sempre, o que não economiza nada.
- **Não escreva em linguagem genérica de negócios.** As palavras dele, ou ele não vai confiar.
- **Não crie algo que envia ou gasta sem pontos de aprovação.** Nunca, peça o dono o que pedir.

## Depois da criação

O dono agora tem uma habilidade com nome que pode acionar ou agendar. Se a nova habilidade esbarrou em uma ferramenta não conectada, "conecte ao meu ERP" (`criar-conector`) é o próximo passo natural: transforma o sistema que falta em uma fonte que funciona. Também por perto: "me atualize", para juntar a nova saída ao quadro diário, e "resumo de segunda", se a habilidade deve alimentar o semanal. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Arquivos de referência

- `referencias/captura-da-rotina.md` — como obter um quadro completo da tarefa sem interrogatório
- `referencias/escrever-habilidade.md` — a estrutura, o frontmatter e onde ficam os pontos de aprovação
- `referencias/armadilhas.md` — os modos de falha que produzem uma habilidade que ninguém usa

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
