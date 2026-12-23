---
name: escrever-abordagem
description: >
  Escreve abordagens a possíveis clientes e sequências de acompanhamento que parecem
  escritas pelo dono, não por uma IA. Aprende o perfil de voz nos e-mails enviados pelo
  próprio dono, apoia cada mensagem em algo específico daquele cliente, monta a sequência
  de acompanhamento, coloca todo envio na fila de aprovação e registra cada contato no
  CRM. Sem conector de e-mail, só redige, para o texto ser colado em qualquer lugar. Use
  sempre que o dono precisar falar com possíveis clientes ou clientes, inclusive "escreva
  este e-mail frio", "redija um acompanhamento", "fale com estes contatos", "o que digo a
  eles", "preciso de uma sequência para esta lista", "dê um toque em quem não respondeu"
  ou "escreva, mas sem parecer robô". Use sempre que o texto de abordagem for a entrega,
  mesmo para uma única mensagem.
---

# Escrever abordagem

Escreva uma abordagem que o dono realmente enviaria com o próprio nome.

A condição que os donos mais repetem é alguma versão de "sem parecer um robô". Donos não enviam texto que os envergonha, então uma mensagem que soa gerada não vale nada, por mais bem estruturada que seja. Aqui a fidelidade à voz é o produto, não um acabamento.

## Etapa 1 — Aprender a voz antes de escrever qualquer coisa

Leia antes [o perfil de voz compartilhado](../../compartilhado/perfil-de-voz.md). Se já existir um perfil lá, use-o e pule para a Etapa 2: refazê-lo toda vez gasta a paciência do dono e causa desvio.

Se não houver perfil, monte um a partir de evidência:

- **Gmail ou Microsoft 365** — puxe de 15 a 30 mensagens enviadas pelo próprio dono a clientes e possíveis clientes. É de longe a melhor fonte. Confirme antes que a caixa de e-mail é do dono (`../../compartilhado/limite-da-conta.md`); os enviados de outro tenant ensinariam a voz errada.
- **HubSpot** — e-mails e notas registrados
- **O site e qualquer texto publicado** — mais fraco, mas real
- **Exemplos colados** — peça três e-mails de que ele gostou

Depois extraia os traços específicos e imitáveis: tamanho das frases, hábitos de saudação e despedida, contrações, se usa pontos de exclamação, quão direto é o pedido, como chama o próprio produto, regionalismos e o que nunca faz. Salve o perfil para que toda execução futura o herde.

**Sem nenhuma amostra, diga isso e peça três.** Escrever em uma voz adivinhada produz exatamente o texto genérico que o dono quer evitar.

## Etapa 2 — Basear cada mensagem em algo real

Um e-mail personalizado não é um modelo com o nome da empresa encaixado. É um que só poderia ter sido enviado àquela pessoa.

Para cada possível cliente, ache o gancho específico. Em ordem de força:

1. O sinal de compra de `encontrar-clientes`: um alvará pedido, um local aberto, uma vaga publicada
2. Uma conexão ou um cliente em comum
3. Algo específico do negócio dele de que o dono possa falar com propriedade
4. Um resultado relevante que o dono obteve para um cliente parecido

Se não houver gancho além de pertencer à categoria, escreva uma mensagem mais curta e abertamente fria e diga que é fria. Uma abertura de falsa intimidade é pior do que uma fria honesta, porque soa como mala direta e destrói a credibilidade na primeira linha.

**O Apollo ou o Clay, quando conectados, podem completar o detalhe de contato e empresa que torna usável um gancho fraco**: cargo, tempo na função, porte da empresa, tecnologias em uso; o tipo de detalhe que evita que a mensagem soe genérica. São dados de enriquecimento, não um gancho por si sós.

## Etapa 3 — Escrever a sequência

Leia `referencias/padroes-de-sequencia.md` para a estrutura por cenário. Padrões:

- **Abordagem fria** — 4 mensagens em 3 semanas
- **Contato conhecido ou indicação** — 3 mensagens em 2 semanas
- **Acompanhamento após reunião** — 2 mensagens em 10 dias
- **Retomada de um cliente que sumiu** — 3 mensagens em 4 semanas

Cada mensagem de uma sequência deve acrescentar algo novo. Um acompanhamento cujo conteúdo inteiro é "só trazendo de volta" ensina as pessoas a ignorar o remetente. Dê a cada toque uma nova razão de existir: um ângulo diferente, um resultado relevante, uma informação realmente útil ou um encerramento limpo.

Regra de tamanho: primeira mensagem com menos de 120 palavras. Os donos deste segmento vendem para pessoas que leem no celular entre um trabalho e outro.

## Etapa 4 — Autochecagem com o teste de texto genérico

Antes de mostrar qualquer coisa, passe todo rascunho por `referencias/teste-de-texto-artificial.md`. Ele pega os padrões específicos que fazem um texto parecer escrito por máquina.

As checagens mais rápidas:

- O dono diria esta frase em voz alta? Se não, reescreva.
- Esta mensagem poderia ir para qualquer outra empresa trocando duas palavras? Se sim, não é personalizada.
- Ela abre com um elogio ao negócio do possível cliente? Exclua; todo mundo faz isso e todo mundo reconhece.
- Há aqui uma expressão que o dono nunca usou na vida? Corte.

Esta etapa não é opcional nem uma formalidade. É a diferença entre um texto que é enviado e um que é reescrito à mão, que é justamente o que a habilidade existe para evitar.

## Etapa 5 — Apresentar para aprovação

Mostre a sequência completa antes que qualquer coisa entre na fila. Siga `referencias/modelo-de-saida.md`.

Apresente a mensagem um inteira e depois o resto da sequência com os assuntos e o ângulo de cada uma. Donos querem ler a primeira com atenção e passar os olhos no formato das demais.

**Entregue conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** uma página HTML no estilo da casa: um cartão por possível cliente ou sequência, cada mensagem como bloco para copiar, para que qualquer mensagem possa ser copiada e enviada à mão.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; os blocos para copiar são o objetivo.

Em todos os casos, a conversa mantém o resumo e a pergunta de aprovação.

Depois pergunte o que mudar. Espere edições: a primeira passada é uma proposta, não uma entrega. Leve toda edição de volta ao perfil de voz, porque uma correção feita uma vez não deveria ter de ser feita de novo.

## Etapa 6 — Pôr envios na fila, com aprovação, um ponto por vez

Enviar e-mail em nome do dono é a ação de maior consequência desta habilidade.

- **Nunca envie sem um sim explícito** para aquele lote específico
- **Diga exatamente o que vai acontecer** antes de perguntar: quantas mensagens, para quem, em que cronograma, de qual conta
- **Nunca envie a um contato marcado como "inferido"** sem apontá-lo separadamente. Devoluções em volume prejudicam o domínio de envio do dono por meses, e esse dano chega ao e-mail com clientes reais
- **A aprovação da mensagem um não é aprovação da sequência.** Confirme os acompanhamentos separadamente, ou deixe-os como rascunho e deixe o dono liberar cada um

**O Mailchimp é um destino de rascunho, não um caminho de envio.** Quando está conectado, uma sequência
aprovada pode ser salva no Mailchimp como conteúdo de campanha, para o dono agendar lá.
Três coisas regem isso:

- **Ele não consegue enviar.** Nada que esta habilidade põe no Mailchimp sai sozinho. O dono aperta enviar no Mailchimp.
- **O planejador recusa campanhas únicas.** O planejador de campanhas do Mailchimp só produz planos multicanal: e-mail mais SMS mais redes sociais. Um e-mail avulso é escrito aqui, na voz do dono, e salvo como conteúdo. Não encaminhe uma mensagem única pelo planejador e não relate uma recusa como falha.
- **Não suponha que consegue ler a lista de público.** Trate a lista de contatos como indisponível, a menos que uma chamada realmente a retorne. Monte a lista de destinatários pelo CRM ou pelo arquivo do próprio dono, como hoje.

**Sem conector de e-mail, rode só com rascunhos.** Produza o texto formatado para colar em qualquer lugar. É um resultado completo, não reduzido: muitos donos preferem enviar do próprio e-mail de qualquer jeito.

## Etapa 7 — Registrar

Registre todo toque no HubSpot quando conectado: o que foi enviado, quando, para quem e em que ponto da sequência está. Sem CRM, mantenha o registro em um arquivo, para que a próxima execução saiba quem já foi contatado.

Contatar alguém duas vezes com a mesma abertura é um erro visível e evitável.

## O que não fazer

- **Não escreva antes de aprender a voz.** Tudo que vem depois depende disso.
- **Não abra com elogio ao negócio.** É o sinal mais claro de todos.
- **Não envie um acompanhamento que só diz "passando para saber".** Todo toque precisa merecer seu lugar.
- **Não encaixe o nome da empresa em um modelo e chame isso de personalizado.**
- **Não envie nada sem aprovação explícita para aquele lote.**
- **Não alegue resultados que o dono não obteve de fato.** Casos de sucesso inventados em uma abordagem são um problema sério, não um exagero.

## Depois do envio

A sequência está aprovada, na fila ou em rascunho, e todo toque está registrado. O próximo passo natural é "atualize o CRM": `manter-crm` mantém a fila de próximos passos em dia conforme chegam respostas. Também por perto: "os contatos estão esfriando" (`responder-contatos-rapido`), para tratar rápido as respostas, e "ache clientes para mim" (`encontrar-clientes`), quando esta lista acabar. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Arquivos de referência

- [`../../compartilhado/perfil-de-voz.md`](../../compartilhado/perfil-de-voz.md) — a voz do dono, compartilhada por toda habilidade que escreve em nome dele
- `referencias/padroes-de-sequencia.md` — estrutura e ritmo por cenário
- `referencias/teste-de-texto-artificial.md` — a lista de verificação que pega texto escrito por máquina
- `referencias/modelo-de-saida.md` — como as sequências são apresentadas para aprovação
- `referencias/armadilhas.md` — os modos de falha que fazem o dono parar de usar isto

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
