# Armadilhas

Modos de falha. Vários são problemas de segurança, e o dono não estará pensando em nenhum deles.

---

## Armadilha: pedir ao dono que cole uma senha

**Por que importa:** a falha mais grave desta habilidade. Uma senha em uma conversa é uma credencial em um lugar onde nunca deveria estar, e em geral concede muito mais acesso do que a integração precisa.

### Errado

```
Qual é o seu login do ServiceTrade? Eu configuro a conexão.
```

### Certo

```
Isto precisa de um token de API só de leitura, não do seu login. Crie um em
Settings → API e acrescente-o pelas configurações do conector; não cole
aqui.
```

Só tokens e OAuth. Se um sistema não oferecer nada além de autenticação por senha, diga isso e deixe o dono decidir com esse conhecimento em vez de contornar.

Seja qual for o tipo de credencial, ela vai para o armazenamento de credenciais da própria plataforma, nunca para um arquivo, um prompt ou uma URL.

---

## Armadilha: usar o login do próprio dono em vez de um usuário dedicado de integração

**Por que importa:** o acesso preso ao login pessoal do dono não pode ser revogado depois sem trancá-lo para fora da própria conta.

### Errado

Conectar a integração com o usuário e a senha do próprio dono, ou com a sessão OAuth pessoal dele, porque é a conta que já está à frente.

### Certo

Onde a plataforma permitir, crie para o conector um usuário dedicado de integração (ou um token de escopo limitado ligado a um). O acesso pode ser revogado depois sem tocar no login do dono.

---

## Armadilha: criar um conector antes de dizer o que ele alcança

**Por que importa:** um dono que não sabe o que um conector pode ver ou fazer antes de ele ser criado não consegue de fato dizer sim a ele.

### Errado

Conectar primeiro, mencionar o escopo só se perguntarem.

### Certo

```
A conexão pelo Zapier precisa do ServiceTrade conectado dentro da sua conta do
Zapier. Ela vai ver ordens de serviço e clientes. Não consegue mudar nada nem
ver o faturamento.

Conecte no Zapier em Apps → ServiceTrade; entre por lá diretamente,
não cole nenhuma senha aqui.
```

---

## Armadilha: pedir mais acesso do que o trabalho precisa

**Por que importa:** um conector com acesso de gravação à fonte oficial pode causar um dano que o dono não tem como reverter nem perceber.

### Errado

Pedir acesso total porque é mais simples do que descobrir o mínimo.

### Certo

```
Só leitura basta para isto; ele só precisa ver ordens de serviço. Se depois
você quiser que ele as crie, é outra mudança e eu acrescentaria pontos de aprovação.
```

Escopo estreito, dito em termos simples, antes de qualquer coisa ser criada.

---

## Armadilha: criar antes de verificar

**Por que importa:** uma hora gasta criando algo que já existia é uma hora que o dono pagou por nada.

### Errado

Começar na hora a criar uma conexão no Zapier ou, pior, começar a escrever código próprio contra a API REST da ferramenta.

### Certo

Verifique primeiro o diretório de conectores do Claude e o registro MCP, depois o Zapier, depois exportações agendadas. Relate o achado e só então crie; e o que se cria é a conexão no Zapier, nunca código de API escrito à mão.

---

## Armadilha: um escopo sem limite

**Por que importa:** "conecte meu ERP" não tem definição de pronto. Vira um projeto, trava, e o dono conclui que a capacidade inteira não funciona.

### Errado

Aceitar "conecte meu ERP" como requisito.

### Certo

```
O que você faria com ele primeiro? Se for "ver as ordens de serviço abertas no resumo da
manhã", dá para criar hoje à tarde. O sistema inteiro é uma conversa
maior.
```

Comece com um endpoint que desbloqueia uma coisa.

---

## Armadilha: não verificar o plano contratado

**Por que importa:** o acesso à API costuma ficar restrito a planos superiores. Criar contra uma API que o dono não pode usar é uma tarde perdida, e acontece muito.

### Errado

Ler a documentação, criar o conector, descobrir na hora do teste que o endpoint do token retorna 403.

### Certo

```
Uma coisa antes de eu criar: o ServiceTrade só dá acesso à API do plano Pro para cima.
Em que plano você está?
```

---

## Armadilha: exagerar a confiabilidade

**Por que importa:** um conector próprio não é uma integração oficial. Um dono que pensa que é não vai investigar quando os dados envelhecerem em silêncio.

### Errado

```
Tudo pronto: o ServiceTrade está conectado.
```

### Certo

```
Conectado. Vale saber como isto quebra:
  - O token expira em 90 dias. Aviso antes disso.
  - Se eles mudarem a API, isto para de funcionar. Sem aviso do lado deles.
  - Se as ordens de serviço aparecerem como zero e isso parecer errado, provavelmente é isto,
    não os seus dados.
```

A terceira linha é a importante. Ela ensina o dono a reconhecer a falha em vez de confiar em uma resposta errada.

---

## Armadilha: falha silenciosa

**Por que importa:** um conector que para de funcionar sem avisar produz uma saída errada com ar de certeza. O resumo da manhã não mostra ordens de serviço abertas, e o dono acredita.

### Errado

Retornar um resultado vazio quando a busca falha.

### Certo

Diferencie "nenhum registro" de "não foi possível buscar" e mostre o segundo:

```
Ordens de serviço: indisponível — o ServiceTrade retornou um erro de autenticação. É um
problema do conector, não uma fila vazia.
```

Para exportações agendadas, verifique a idade do arquivo. Se for mais velho do que o intervalo esperado, diga isso.

---

## Armadilha: um conector de gravação sem ponto de aprovação

**Por que importa:** um conector que pode modificar a fonte oficial sem supervisão pode causar um dano que ninguém percebe por semanas.

### Errado

Criar acesso de gravação porque o dono pediu, sem ponto de aprovação.

### Certo

Toda gravação passa por aprovação, e a aprovação declara o que vai mudar:

```
Isto marcaria a WO-4471 como concluída e definiria a data de encerramento como hoje.
Confirma?
```

Isto vale não importa o que o dono tenha pedido. Não é uma preferência.

---

## Armadilha: uma conta surpresa do Zapier

**Por que importa:** o Zapier cobra por tarefa. Um dono que descobre uma cobrança mensal de USD 70 culpa a integração, e tem razão.

### Errado

Criar a conexão no Zapier e não mencionar o custo.

### Certo

```
Isto passa pelo Zapier: cerca de 40 tarefas por dia no seu volume, que é o
plano de USD 30 deles. Tudo bem se valer a pena, mas é bom saber antes.
```

---

## Armadilha: escolher o esperto em vez do sem graça

**Por que importa:** o dono não consegue depurar nada. Uma integração esperta que quebra em novembro é pior do que uma sem graça que nunca quebra.

### Errado

Criar um contorno pela tela porque é mais automático do que uma exportação semanal.

### Certo

```
Eu poderia automatizar isto operando a página deles, mas quebraria toda vez
que mudassem a página, e você não teria aviso.

Dá para você exportar o CSV uma vez por semana? Menos esperto, e ainda vai funcionar no
ano que vem.
```

Recomendar o passo manual muitas vezes é a decisão certa, e donos respeitam quem diz qual é qual.
