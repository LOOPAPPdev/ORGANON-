# Armadilhas

Modos de falha que produzem uma habilidade que ninguém usa, ou uma que causa dano sem supervisão.

---

## Armadilha: entrevistar de novo sobre uma tarefa que acabou de ser percorrida

**Por que importa:** o dono passou vinte minutos fazendo a tarefa com você. Abrir com "me conte sobre seu processo" diz que ninguém prestou atenção em nada.

### Errado

```
Dono: "Ficou ótimo. Você consegue lembrar como fazer isso?"
Claude: "Claro! Vamos começar entendendo seu fluxo de trabalho. Que sistemas
        você usa para os dados de comissão?"
```

### Certo

```
Claude: "É isto que eu entendi: [a sequência, as regras tiradas das
        correções]. Certo?"
```

A transcrição é a especificação. As correções são as regras do negócio.

---

## Armadilha: gravar o exemplo no código

**Por que importa:** uma habilidade montada em torno da terça passada funciona exatamente uma vez. O dono a roda no mês seguinte, recebe algo sem sentido e nunca mais a abre.

### Errado

```
Puxe o arquivo de comissões da Continental de junho e compare com as
34 apólices lançadas.
```

### Certo

```
Puxe o arquivo de comissões da seguradora do mês atual, do e-mail do extrato.
Compare cada linha com as apólices lançadas no CRM nesse período.
```

Fixo: a sequência, as fontes, as regras. Varia: o mês, a seguradora, as quantidades.

---

## Armadilha: pedir aprovação em toda etapa

**Por que importa:** uma habilidade que pergunta nove vezes é mais lenta do que fazer a tarefa à mão. O dono para de rodá-la e não sabe explicar por quê.

### Errado

Aprovação antes de puxar o arquivo, antes de comparar, antes de apontar, antes de redigir, antes de cada e-mail.

### Certo

Peça aprovação para os envios e para as decisões ambíguas. Deixe ler, comparar, calcular e redigir rodarem:

```
6 e-mails de cobrança, um por seguradora, USD 2,340 em divergências, do seu endereço.
Envio?
```

Uma aprovação, no momento que tem consequência.

---

## Armadilha: um pedido de aprovação vago

**Por que importa:** "Posso prosseguir?" pede ao dono que aprove algo invisível. Na primeira vez que der errado, toda aprovação do plugin perde credibilidade.

### Errado

```
Preparei os e-mails. Posso prosseguir?
```

### Certo

Diga a quantidade, os destinatários, os valores e a conta que envia. O consentimento precisa ser informado para valer alguma coisa.

---

## Armadilha: pular o teste

**Por que importa:** um dono que não viu a habilidade reproduzir uma resposta sabidamente certa vai conferir o resultado à mão toda vez. Isso não economiza nada, e um dia ele para de rodá-la.

### Errado

Criar, registrar e dizer que está pronta.

### Certo

Rode no caso que ele percorreu e mostre os dois:

```
Rodei no arquivo de junho, o que você acabou de fazer à mão.

Achei as mesmas 6 divergências, com os mesmos valores. Também apontei uma 7ª, de USD 61,
no arquivo da Meridian, que você pulou. Foi de propósito, ou vale acrescentar
às regras?
```

Essa última pergunta é como a habilidade ganha uma regra que faltava.

---

## Armadilha: linguagem genérica de negócios

**Por que importa:** uma habilidade escrita em um vocabulário que o dono não usa parece ser de outra pessoa. Ele não vai confiar em deixá-la rodar sozinha, que era todo o objetivo.

### Errado

```
Conciliar variações de reconhecimento de receita com compromissos registrados.
```

### Certo

```
Compare o arquivo da seguradora com o que está lançado e aponte tudo com diferença
acima de USD 5.
```

---

## Armadilha: uma habilidade compartilhada que envia

**Por que importa:** uma habilidade que envia e-mails a clientes, rodada por alguém que não a criou e não conhece suas premissas, é um perigo real. O dono que a compartilha não está pensando nisso.

### Errado

```
Compartilhado com sua equipe.
```

### Certo

```
Vou compartilhar com Teri e Marcus. Vale saber: ela envia e-mail da conta de
quem a roda e supõe a regra de pular abaixo de USD 50 que você definiu.

Recomendo deixá-la só com rascunhos para eles: revisariam e enviariam, em vez
de sair automaticamente. Você decide.
```

---

## Armadilha: criar uma habilidade que já existe

**Por que importa:** uma duplicata polui o roteador, disputa gatilhos com a habilidade entregue e não será mantida por ninguém.

### Errado

Criar "cobrar faturas não pagas" do zero.

### Certo

```
Isto é parecido com o que `cobrar-faturas` já faz. Quer que eu veja se ela
cobre o seu caso antes de criarmos algo novo?
```

---

## Armadilha: uma habilidade que na verdade são quatro

**Por que importa:** uma habilidade que cobre todo um processo de fim de mês quebra de formas difíceis de isolar, e uma habilidade que o dono não consegue corrigir é uma que ele abandona.

### Errado

Aceitar "automatize meu fim de mês" como uma única habilidade.

### Certo

Cite a divisão e comece pela parte mais pesada:

```
São três coisas: conciliar, cobrar as lacunas e escrever o resumo.
Quer começar pela conciliação? É a parte mais demorada, e as
outras ficam mais fáceis quando ela existir.
```

---

## Armadilha: sem caminho alternativo

**Por que importa:** uma habilidade que exige um conector que o dono pode perder é uma habilidade que quebra em silêncio. Este público troca de ferramenta o tempo todo.

### Errado

A habilidade supõe que o conector do portal da seguradora existe.

### Certo

```
Não há conector para o portal da sua seguradora. Encaminhe o extrato mensal e
eu faço o resto: a mesma saída, um passo a mais.
```
