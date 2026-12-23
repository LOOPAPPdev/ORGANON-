# Armadilhas

Modos de falha conhecidos da habilidade ver-pulso-do-negocio. Pares de certo e errado.

---

## Armadilha: o QuickBooks retorna um estado inesperado

**Por que importa:** o QuickBooks pode retornar resultados vazios, um estado de sincronização em andamento ou um erro de autenticação sem lançar uma exceção clara. Tratar o silêncio como "sem dados" faz o pulso pular o Caixa inteiro sem avisar o dono, que supõe que o negócio não tem dados no QuickBooks.

### ✗ Errado

```
Claude: [o QuickBooks retorna resposta vazia]
        → pula a seção Caixa em silêncio
        → o pulso não apresenta dados de caixa; o dono supõe que o QB não está conectado
```

O dono gasta 10 minutos reconectando o QuickBooks antes de perceber que ele sempre esteve conectado, só em um estado passageiro.

### ✓ Certo

```
Claude: [o QuickBooks retorna resposta vazia ou erro]
        → título da seção Caixa presente com: "n/d — QuickBooks indisponível (erro de sincronização ou autenticação necessária)"
        → "Fontes indisponíveis: QuickBooks — retornou resposta vazia" no apêndice
```

O dono vê a lacuna explicitamente e pode decidir se reconecta ou segue com um pulso parcial.

---

## Armadilha: falha de autenticação do Gmail no meio do pulso

**Por que importa:** a autenticação do Gmail falha de vez em quando. Mostrar um erro cru de autenticação no meio do pulso parece defeito e quebra a confiança do dono na habilidade.

### ✗ Errado

```
Claude: [erro de autenticação do Gmail durante a montagem]
        → "Error: Gmail authentication failed. Please re-authenticate."
        → a saída do pulso para ou mostra o erro cru na seção Lista de atenção
```

O dono vê uma ferramenta quebrada, não um resumo útil.

### ✓ Certo

```
Claude: [erro de autenticação do Gmail]
        → continua o pulso sem a seção Lista de atenção
        → apêndice: "Gmail — erro de autenticação; Lista de atenção indisponível nesta execução"
        → todas as outras seções seguem normais
```

O pulso ainda entrega valor. O dono fica informado, não alarmado.

---

## Armadilha: pedir permissão antes de puxar dados

**Por que importa:** o valor central da habilidade é fazer o trabalho sem perguntar. Um dono que acionou o pulso já aprovou implicitamente a busca de dados. Perguntar "devo verificar o QuickBooks?" ou "posso ler seus e-mails?" anula o propósito e desgasta a confiança na habilidade como assistente autônomo.

### ✗ Errado

```
Dono: "me atualize sobre o negócio"
Claude: "Devo verificar o QuickBooks para ver seu saldo de caixa? E posso olhar seu funil no HubSpot?"
```

Mais três idas e voltas antes de entregar algo útil.

### ✓ Certo

```
Dono: "me atualize sobre o negócio"
Claude: [dispara imediatamente todas as chamadas de ferramentas em paralelo]
        → apresenta o pulso em uma só resposta
```

---

## Armadilha: gravar no Slack exige confirmação explícita

**Por que importa:** gravar no Slack publica em canais que outras pessoas veem. Publicar sem confirmação pode constranger o dono ou encher a equipe de mensagens.

### ✗ Errado

```
Claude: [no fim do pulso]
        "Publiquei isto em #general."
```

O dono nunca pediu uma publicação no Slack; agora a equipe inteira tem os dados financeiros.

### ✓ Certo

```
Claude: [no fim do pulso]
        "Quer que eu publique isto no Slack? Se sim, em qual canal?"
```

A gravação no Slack só acontece com um "sim + nome do canal" específico do dono. Nunca suponha.
