# Como escrever uma habilidade

A estrutura que uma habilidade criada precisa seguir para funcionar como tudo o mais neste plugin.

---

## Formato

```
habilidades/<nome>/
  SKILL.md              obrigatório — frontmatter mais etapas numeradas
  referencias/          opcional — detalhe carregado sob demanda
    <assunto>.md
```

Sem diretório `tests/`. Este plugin não os usa, e um link para um que não existe é uma referência quebrada.

---

## Frontmatter

```yaml
---
name: <igual à pasta, exatamente — minúsculas, hífens, sem sublinhados>
description: >
  <O que faz e depois quando acioná-la. Terceira pessoa. Um parágrafo.>
allowed-tools: Read, WebFetch
---
```

`allowed-tools` pré-aprova ferramentas; não concede novas. Declare só o que as etapas da habilidade usam: `Read, WebFetch` cobre uma habilidade que lê arquivos e busca páginas. Nunca acrescente `Bash` a uma habilidade que não roda um comando de terminal.

Só estes campos são seguros: `name`, `description`, `allowed-tools`, `license`, `metadata`, `compatibility`, `version`. Qualquer outro arrisca a rejeição pelo interpretador.

**Dois padrões quebram o interpretador YAML do Cowork.** Evite os dois:

- Uma descrição que contém colchetes e barras verticais ao mesmo tempo. Escreva o uso em texto corrido.
- Um espaço a preencher em negrito (asteriscos duplos em volta de uma palavra entre colchetes), sobretudo dentro de um bloco de código cercado. Use sinais de menor e maior simples para espaços a preencher.

---

## A descrição é o gatilho

É a única coisa que decide se a habilidade dispara. Acertá-la importa mais do que qualquer coisa no corpo.

Ela precisa das duas metades:

- **O que faz** — concreto, em terceira pessoa
- **Quando acionar** — as frases reais que o dono usa

Use as palavras reais do dono. Se ele diz "o arquivo da seguradora", a descrição diz arquivo da seguradora. Um texto genérico faz a habilidade ficar parada enquanto o dono faz a tarefa à mão.

Prefira acionar demais. Uma habilidade que dispara sem necessidade custa uma frase. Uma que fica calada quando era necessária custa a tarde do dono, e ele conclui que nada daquilo funciona.

```
Errado: Concilia dados de comissão.

Certo:  Compara o arquivo mensal de comissões da seguradora com o que está lançado
        no CRM, aponta tudo com diferença acima de USD 5 e redige um e-mail de
        cobrança por seguradora. Use sempre que o dono mencionar comissões, o arquivo
        da seguradora, conferir o que lhe devem, ou disser que o extrato mensal
        chegou.
```

---

## Estrutura do corpo

Etapas numeradas, como no resto do plugin:

```markdown
# <Nome da habilidade>

<Uma ou duas linhas sobre para que serve e por que importa.>

## Etapa 1 — <verbo no infinitivo>

<O que fazer. Explique o porquê quando o motivo não for óbvio.>

## Etapa 2 — <verbo no infinitivo>

...

## O que não fazer

- **<O erro>** — <por que importa>

## Arquivos de referência

- `referencias/<arquivo>.md` — <o que contém e quando ler>
```

Menos de cerca de 125 linhas. O detalhe vai para `referencias/`, que só carrega quando necessário.

**Explique o raciocínio.** Uma habilidade que diz "sempre verifique X" é seguida ao pé da letra e quebra no caso-limite. Uma que diz "verifique X, porque senão acontece Y" é tratada com bom senso quando a situação é um pouco diferente.

---

## Onde ficam os pontos de aprovação

Peça aprovação para tudo que:

- **Envia** — e-mail, mensagem, fatura, tudo que um terceiro vê
- **Gasta** — pedidos, pagamentos, verba de anúncios
- **Publica** — posts, anúncios, conteúdo público
- **Exclui ou sobrescreve** — tudo que não dá para recuperar
- **Compromete** — datas, preços, escopo

Não peça aprovação para ler, calcular, redigir ou criar arquivos internos.

Um ponto de aprovação diz o que vai acontecer antes de perguntar:

```
Certo:  6 e-mails de cobrança, um por seguradora, somando USD 2,340 em divergências,
        do seu endereço. Envio?

Errado: Posso prosseguir?
```

A versão errada pede ao dono que aprove algo que ele não vê. Isso não é consentimento, é carimbo, e na primeira vez que der errado ele deixa de confiar em toda aprovação do plugin.

**De três a cinco pontos de aprovação em uma habilidade é saudável.** Nove significa que ela é pior do que fazer a tarefa à mão.

---

## O caminho alternativo é obrigatório

Toda habilidade funciona sem nenhum conector. É um requisito rígido de projeto, não um extra: este público tem ferramentas demais espalhadas para qualquer outra coisa.

O caminho alternativo costuma ser um destes:

- Enviar um CSV ou XLSX
- Colar o texto
- Encaminhar o e-mail
- Pesquisar na web
- Produzir arquivos para o dono enviar à mão

Diga isso com clareza, sem tom de desculpa:

```
Não há conector para o portal da sua seguradora. Encaminhe o e-mail do extrato
mensal e eu faço o resto: a mesma saída, um passo a mais para você.
```

---

## Regras que toda habilidade criada herda

**Nunca invente um número.** Dado que falta é relatado como faltante, pelo nome. Os donos encaminham estas saídas a bancos e contadores.

**Escreva no vocabulário do dono.** Não no jargão contábil ou de marketing.

**Um caminho preferido, mais uma saída de emergência.** Não ofereça três opções.

**Cite o registro específico.** "Algumas divergências" não serve. "USD 412 no arquivo da Continental, linha 34" permite agir.

**Use a voz do dono ao redigir por ele.** Se a habilidade criada redige qualquer coisa em nome do dono (e-mail, post, resposta, carta), a etapa de redação deve ler primeiro [o perfil de voz compartilhado](../../../compartilhado/perfil-de-voz.md), escrito a partir de um SKILL.md como o caminho dois níveis acima até `compartilhado/perfil-de-voz.md`. Acrescente a nova habilidade à tabela de leitores desse arquivo, para que uma correção feita uma vez pelo dono valha em todo lugar.

---

## Como registrá-la

Acrescente a habilidade à tabela de rotas de `roteador-pequenos-negocios` com as frases-gatilho que o dono realmente usa e o conector que ela exigir. O roteador se recusa a encaminhar para uma habilidade cujo conector obrigatório não está conectado, então esse campo importa.

Depois ofereça um agendamento, se for recorrente. O agendamento é o que transforma "uma habilidade que eu poderia rodar" em "algo que acontece sem mim".
