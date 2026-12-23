# Armadilhas

Modos de falha que produzem uma lista para a qual ninguém liga ou, pior, uma que prejudica o dono.

---

## Armadilha: pedir ao dono que descreva o cliente ideal

**Por que importa:** donos descrevem para quem gostariam de vender. Os dados descrevem quem de fato paga. As duas coisas diferem de um jeito que importa, e a diferença costuma ser toda a descoberta.

### Errado

```
Claude: "Quem é seu cliente ideal?"
Dono:   "Clientes comerciais de médio porte, na verdade qualquer um que valorize qualidade."
```

Isso gera uma busca sem nenhum filtro utilizável.

### Certo

```
Claude: [lê 340 clientes no QuickBooks, ordena por valor, compara quartis]
        "Seus melhores clientes são administradores de imóveis comerciais com 3 a 15
        prédios em até 25 milhas, que vieram por indicação. Os piores são
        chamados residenciais de emergência vindos de anúncios de busca. Confere?"
Dono:   "Sim, mas acima de 15 prédios eles vão para as grandes empresas regionais."
```

O trabalho do dono é corrigir o perfil, não inventá-lo.

---

## Armadilha: a lista de quinhentas linhas

**Por que importa:** uma lista enorme devolve ao dono o trabalho de qualificação, que é o que ele tentava delegar. Ele abre, não sabe por onde começar e nunca mais abre.

### Errado

Copiar toda empresa da categoria em um raio de 50 milhas. Entregar 512 linhas.

### Certo

De quarenta a sessenta linhas, cada uma com um motivo para ligar, ordenadas por pontuação. Diga o que foi cortado e por quê:

```
47 empresas atingiram o critério; outras 61 foram achadas e cortadas por baixa adequação.
```

---

## Armadilha: um endereço de e-mail fabricado

**Por que importa:** é a falha mais danosa desta habilidade. Enviar a endereços adivinhados em volume faz o domínio de envio do dono ser marcado. Isso prejudica o e-mail com clientes reais por meses, e ele não vai ligar o problema a uma lista de seis semanas atrás.

### Errado

```
Contato: dana.whitfield@ridgelinepg.com
```

Construído a partir de um padrão de nomes e apresentado como fato.

### Certo

```
Contato:   Dana Whitfield, Facilities Director
Caminho:   dana.whitfield@ridgelinepg.com
Confiança: inferido — deduzido do padrão de outros dois endereços desta
           empresa, não verificado
```

A etapa seguinte de abordagem trata endereços inferidos de outro jeito. Ela só consegue isso se o nível de confiança for honesto.

---

## Armadilha: um sinal de compra inventado

**Por que importa:** o dono abre a ligação com o sinal. Se estiver errado, a ligação acaba na hora e ele deixa de confiar em toda linha da lista.

### Errado

```
Por que agora: provavelmente em expansão, com base em tendências do setor
```

É um palpite fantasiado de fato.

### Certo

```
Por que agora: pediu alvará para um 7º prédio em 14 de mar (registros do condado)
```

Ou, com honestidade:

```
Por que agora: nenhum gatilho específico encontrado; boa adequação, abordagem fria
```

Uma linha sem sinal é aceitável. Uma linha com um sinal fictício não é.

---

## Armadilha: gravar no CRM sem aprovação

**Por que importa:** desfazer uma importação em massa de 47 empresas e 39 contatos em um CRM em uso leva horas se o dono não a queria, e não há um botão de desfazer ao alcance dele.

### Errado

Criar os registros e depois mencionar.

### Certo

Diga exatamente o que será criado, inclusive a etiqueta e a confirmação de que nada existente muda. Espere um sim.

---

## Armadilha: empresas extintas na lista

**Por que importa:** diretórios envelhecem. Três ligações perdidas seguidas e o dono abandona a lista, por melhores que sejam as linhas 4 a 47.

### Errado

Aceitar a lista da associação sem conferir.

### Certo

Confirme que cada empresa ainda existe e ainda parece ativa antes de entrar na lista. É rápido e protege as dez primeiras linhas, as únicas que têm chance de ganhar confiança.

---

## Armadilha: tratar a falta do Apollo como impedimento

**Por que importa:** a maioria dos donos deste segmento não tem um provedor de dados conectado e nunca terá. Se a habilidade trava sem um, não funciona para a maior parte do público.

### Errado

```
"Preciso do Apollo conectado para montar uma lista de possíveis clientes."
```

### Certo

```
"O Apollo não está conectado, então vou montar isto com fontes públicas: pedidos
de alvará, a lista da associação de imóveis e sites de avaliações. Espere uma lista
menor do que a de um provedor de dados, mas cada linha será uma que eu realmente
conferi."
```

Listas feitas pela web costumam ser melhores por linha. Diga isso com clareza em vez de se desculpar pelo caminho.
