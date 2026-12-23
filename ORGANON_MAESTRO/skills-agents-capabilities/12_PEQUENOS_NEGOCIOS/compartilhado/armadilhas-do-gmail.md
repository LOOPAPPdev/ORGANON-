# Armadilhas da caixa de entrada do Gmail

Três coisas que fazem uma habilidade que lê e-mails relatar algo errado com segurança, ou
vazar algo que não deveria.

---

## Armadilha 1 — a busca de marcador por ID não retorna nada, em silêncio

A documentação do próprio conector do Gmail diz que a busca por marcador usa **IDs**,
não nomes de exibição, e indica `list_labels` para obtê-los. Seguir essa
instrução retorna um resultado vazio.

Mesma caixa de entrada, mesmo momento:

| Consulta | Conversas retornadas |
|---|---|
| `label:Label_2` (o ID de "Leads") | **0** |
| `label:Leads` (o nome de exibição) | **201** |

`list_labels` informa que o marcador tem 219 mensagens, então ele é real e está
preenchido. A forma com ID simplesmente não encontra nada, e falha do pior jeito
possível: sem erro, sem aviso, uma lista vazia que parece exatamente um marcador vazio.
A habilidade que faz o que está documentado conclui que não há contatos e diz isso.

**A regra.** Busque marcadores pelo **nome de exibição** — `label:Leads`, `label:AP`,
`label:Support`. Use `list_labels` para confirmar que o marcador existe e quantas
mensagens tem, e depois busque pelo nome. Nomes com mais de uma palavra levam aspas:
`label:"Client work"`.

**Sempre confira um resultado vazio de outra forma.** Se a busca por marcador não retorna nada, mas
`list_labels` diz que o marcador tem mensagens, a consulta está errada, não a caixa de entrada.
Nunca relate "sem mensagens" com base em uma única busca de marcador vazia.

## Armadilha 2 — a caixa de entrada é quase toda de máquinas, em duas camadas

Excluir o remetente óbvio da loja não basta. Em uma caixa de entrada, de
201 conversas recebidas em catorze dias:

- **camada um** — e-mails da loja e dos processadores: pedido feito, pagamento
  recebido, repasse enviado, reembolso emitido
- **camada dois** — tudo o que sobrou depois de filtrar a camada um *ainda* era ruído:
  sequências de boas-vindas de SaaS, boletins de produtos, promoções de créditos de anúncio, avisos de
  acesso, e-mails de senha de uso único

A correspondência humana foi zero nesse período. As consultas reais estavam todas
no marcador `Leads`, não soltas na caixa de entrada.

**A regra.** Filtre as duas camadas antes de contar algo como e-mail humano recebido:
remetentes de lojas e processadores e, depois, remetentes em massa e transacionais —
`no-reply`, `noreply`, `notifications@`, `store+`, `learn@`, `ads-` e
semelhantes. Se nada sobrar, a resposta honesta é zero, dita com clareza. Nunca
apresente a contagem bruta de conversas como volume de consultas.

## Armadilha 3 — nunca reproduza um código de autenticação

Uma caixa de entrada real contém material de autenticação. Por exemplo:

> *"Use a seguinte senha de uso único (OTP) para entrar na sua conta Zoho.
> Esta OTP é válida por 15 minutos… 0000000"*

Resumos de e-mail, resumos da manhã e triagens citam assuntos e trechos. Qualquer um
deles levaria esse código para fora da caixa de entrada: para a transcrição de uma conversa, um arquivo
salvo ou um canal do Slack que outras pessoas leem. Um código de uso único em um canal
compartilhado é uma conta invadida à espera de alguém perceber.

**A regra.** Material de autenticação nunca sai da caixa de entrada. Isso cobre
senhas de uso único, códigos de verificação e de segurança, links de redefinição de senha,
links mágicos de acesso, chaves e tokens de API e pedidos de autenticação de vários fatores.

Classifique-os como resolvidos e conte-os. Nunca cite o assunto, nunca cite
o trecho, nunca inclua o corpo, nunca siga nem reproduza o link. Se um
precisar mesmo ser citado, cite só a categoria:

```
Resolvidos (14) — 6 boletins, 5 avisos de plataforma, 3 códigos de acesso e segurança
```

**Isto fica mais rígido conforme o resultado circula.** Um código na conversa é ruim; um código em uma
mensagem do Slack ou em um documento salvo é pior, porque sobrevive à conversa
e alcança pessoas que nunca estiveram nela. Gravações externas seguem a leitura mais
rígida desta regra.

Relacionado: o mesmo instinto vale para um e-mail de mudança de dados de pagamento, que é
o caso de fraude de transferência tratado à parte em `organizar-emails`: mostre esse
em destaque, sem rascunho, em vez de ocultá-lo. A diferença é que um
pedido fraudulento de transferência é algo que o dono precisa *ver*; uma OTP é algo que
ninguém além do dono deve ver. Destaque contra silêncio, ambos de propósito.
