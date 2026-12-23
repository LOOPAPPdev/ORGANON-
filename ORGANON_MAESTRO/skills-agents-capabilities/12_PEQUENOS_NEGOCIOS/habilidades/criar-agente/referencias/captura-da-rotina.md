# Captura da tarefa

O objetivo é um quadro completo sem interrogatório. Os donos abandonam isto no meio se parecer preencher um formulário.

---

## Melhor caso: ele acabou de fazer

Se a tarefa foi percorrida nesta conversa, a transcrição é a especificação. Não recomece com perguntas.

Extraia:

- **A sequência** — o que aconteceu, em ordem
- **As fontes** — todo arquivo, sistema ou lugar de onde vieram dados
- **As decisões** — todo ponto em que houve um julgamento
- **As correções** — toda vez que o dono disse "não, na verdade"

**As correções são a parte mais valiosa.** Elas trazem regras que o dono nunca pensaria em declarar, porque para ele são óbvias. "Não, pule tudo abaixo de USD 50" é uma regra do negócio que não teria aparecido em nenhuma entrevista.

Depois confirme o formato em uma só passada, em vez de várias:

```
É isto que eu entendi:

  1. Puxar o arquivo de comissões da seguradora do e-mail mensal
  2. Comparar cada linha com o que está lançado no CRM
  3. Apontar tudo com diferença acima de USD 5
  4. Redigir um e-mail de cobrança por divergência, um por seguradora
  5. Você revisa e envia

Regras que percebi: pular tudo abaixo de USD 50. Acima de USD 500 você quer
olhar pessoalmente antes de cobrar.

Certo?
```

Um bloco, uma pergunta.

---

## Senão: pergunte sobre a última vez

Uma descrição abstrata produz uma habilidade abstrata. Ancore em um caso específico:

```
Me conte passo a passo a última vez que você fez isto. O que abriu primeiro?
```

Depois siga a sequência real. Pergunte o que aconteceu em seguida, não o que costuma acontecer.

As perguntas que rendem as respostas mais úteis:

- O que você abriu primeiro?
- De onde veio esse número?
- O que faria você parar e pensar aqui?
- O que deu errado na última vez que isto foi mal?
- O que você nunca iria querer que isto fizesse sozinho?

**As duas últimas são as que mais importam.** O modo de falha e o limite rígido são o que transforma uma automação frágil em uma que o dono deixa rodar sem supervisão.

---

## O que capturar, lista de verificação

```
Tarefa:       <como o dono a chama>
Gatilho:      <o que o leva a fazê-la — uma data, um e-mail, um pedido>
Frequência:   <semanal, mensal, avulsa>
Fontes:       <todo sistema, arquivo ou caixa de e-mail envolvido>
Sequência:    <passos, em ordem>
Regras:       <limites, exclusões, exceções>
Julgamento:   <onde ele decide, e não o processo>
Saída:        <o que existe no fim, e quem vê>
Nunca:        <o que não pode fazer sozinha>
Tempo:        <quanto leva à mão — este é o número do retorno>
```

Vale perguntar explicitamente pela linha Tempo. "Duas horas toda segunda" é o que o dono vai repetir quando alguém perguntar se valeu a pena; esse número merece ser guardado.

---

## Quanto perguntar

De três a cinco perguntas, no máximo, antes de mostrar um rascunho.

Um dono que queria economizar duas horas por semana não vai gastar quarenta minutos especificando uma habilidade. Chegue rápido a um rascunho: um rascunho errado é mais fácil de corrigir que uma página em branco, e a correção rende informação melhor do que a pergunta renderia.

```
Isso basta para uma primeira versão. Vou redigir e você me diz o que está
errado; é mais rápido do que eu adivinhar mais perguntas.
```

---

## Quando a tarefa é grande demais

Algumas tarefas descritas são na verdade quatro tarefas. "Cuidar de todo o meu fim de mês" não é uma habilidade só.

Diga isso e proponha a divisão:

```
São na verdade três coisas: conciliar as contas, cobrar as lacunas e
escrever o resumo. Como uma habilidade só, isso quebra de formas
difíceis de achar.

Quer começar pela conciliação? É a parte mais demorada, e as
outras duas ficam mais fáceis quando ela existir.
```

Comece pela parte que leva mais tempo à mão. Aqui o impulso importa mais do que a completude: um dono com uma habilidade funcionando cria mais três.

---

## Quando a tarefa não deveria ser uma habilidade

Às vezes a resposta honesta é que uma habilidade entregue já cobre o caso, ou que a tarefa varia demais para automatizar.

Diga isso com clareza:

```
Isto é parecido com o que `cobrar-faturas` já faz. Quer que eu veja se ela
cobre o seu caso antes de criarmos algo novo?
```

Ou:

```
Cada uma destas parece seguir um rumo diferente. Eu poderia criar algo que
trata o formato comum, mas você ainda revisaria cada uma, que é a maior parte
do trabalho. Vale a pena, ou uma lista de verificação serviria melhor?
```

Criar uma habilidade desnecessária custa a confiança do dono quando ela falha e polui o roteador para todo pedido futuro.
