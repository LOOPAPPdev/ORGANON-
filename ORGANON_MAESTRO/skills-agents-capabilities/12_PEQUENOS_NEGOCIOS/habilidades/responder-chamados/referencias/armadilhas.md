# Armadilhas — responder-chamados

Casos-limite em que esta habilidade tem mais chance de errar.

---

## Armadilha: usar a voz do dono, não um tom "profissional" genérico

**Por que importa:** o valor desta habilidade é que as respostas soam como se o dono as tivesse escrito. Um rascunho corporativo sem graça é reescrito do zero: esforço perdido.

### ✗ Errado

> Prezado cliente,
>
> Agradecemos seu contato. Pedimos desculpas por qualquer inconveniente e estamos comprometidos em resolver sua questão em tempo hábil. Aguarde de 3–5 dias úteis para o processamento.
>
> Atenciosamente, Atendimento ao Cliente

### ✓ Certo

Leia antes `../../../compartilhado/perfil-de-voz.md` e redija no registro real do dono. Se esse arquivo ainda não tiver um perfil, siga a instrução "Quando não há amostra" dele: peça três e-mails de que o dono gostou. Se ele recusar ou não tiver nada à mão, escreva de forma simples e diga que o rascunho está sem voz própria, em vez de inventar uma personalidade. Um dono curto e direto recebe um rascunho curto e direto. Um dono caloroso e falante recebe calor e as manias de pontuação dele preservadas.

---

## Armadilha: apontar lacunas de dados dentro do texto, não no fim

**Por que importa:** se o PayPal não tem transação correspondente e o rascunho diz "seu reembolso de USD 64.00 está sendo processado", o dono vai enviar uma afirmação falsa. Lacunas de dados precisam estar visíveis no ponto em que afetam a mensagem.

### ✗ Errado

Redigir a resposta como se todos os dados estivessem disponíveis e depois acrescentar uma nota de rodapé: "Nota: não encontrei uma transação no PayPal."

### ✓ Certo

Insira o aviso da lacuna dentro do rascunho, na frase exata em que importa:

> Oi, Sarah, obrigado pelo contato. Verifiquei seu pedido *[Nota: nenhuma transação do PayPal encontrada para este e-mail; confira o ID do pedido antes de enviar]* e quero resolver isto.

O dono vê o problema antes de clicar em enviar.

---

## Armadilha: várias transações do PayPal para o mesmo cliente

**Por que importa:** um cliente com dois pedidos, um reembolsado e outro não, quebra uma consulta simples de "mais recente" e produz o rascunho errado.

### ✗ Errado

Escolher automaticamente a transação mais recente e prosseguir sem avisar o dono.

### ✓ Certo

Mostre todas as transações correspondentes e pare:

> *"Encontrei 2 transações do PayPal deste cliente: (1) USD 49.00 · 2026-03-14 · Concluída · (2) USD 129.00 · 2026-04-01 · Concluída. É sobre qual delas?"*

Espere o dono confirmar antes de escrever o rascunho.
