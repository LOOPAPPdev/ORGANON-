# Encaminhar a carta-proposta ao DocuSign

Só na Fase 6, e só quando o usuário escolheu DocuSign na Fase 1.

Usa o Claude in Chrome para operar a tela do DocuSign, para que o dono não precise mexer
no DocuSign à mão.

---

## A regra rígida

**O envelope é salvo como rascunho e nunca enviado.** A Fase 6 não passa de
"Save as draft" sem o usuário confirmar explicitamente que revisou o envelope
e quer que ele seja enviado. Uma carta-proposta que chega a um candidato antes de o dono lê-la
não tem volta.

---

## Por que o navegador e não a API

A API do DocuSign só aceita um documento de um modelo já presente na conta ou
de uma URL que ela consiga buscar sem credenciais. Não aceita envio de arquivos. Uma
carta-proposta cita uma pessoa e diz o salário dela, então colocá-la em um endereço
público para satisfazer o conector não é uma opção, por mais cômodo que seja.

O fluxo no navegador contorna isso: o arquivo é enviado da própria sessão iniciada do
usuário, e nada é publicado em momento algum. É por isso que esta fase é escrita como um fluxo de tela.

---

## Fluxo no navegador

1. Navegue até `https://app.docusign.com`. O usuário já deve estar com a sessão iniciada. Se uma
   tela de login aparecer, pare, peça que ele entre e continue depois.
2. Clique em **Start** e depois em **Send an Envelope**. Conforme a versão da tela, pode aparecer
   como **New** ou **Use a Template**.
3. **Envie a carta-proposta.** Clique em "Upload Documents" e envie o
   arquivo `[Role]-Offer-Letter.docx` criado na Fase 5.
4. **Acrescente o signatário.** Em Recipients, acrescente o candidato como signatário com o papel "Signer".
   Peça o nome e o e-mail do candidato, se ainda não foram informados.
5. **Acrescente o remetente como destinatário em cópia (CC)** se o usuário quiser uma cópia. Pergunte na dúvida.
6. **Defina o assunto:** `Proposta de emprego — [Título do cargo] na [Nome da empresa]`
7. **Acrescente uma mensagem.** Duas linhas calorosas ao candidato, pelo primeiro nome: é um prazer fazer
   a proposta, revise e assine quando puder, perguntas são bem-vindas.
8. **Posicione os campos de assinatura.** No documento, ponha um campo Signature e um campo Date Signed
   na linha de aceite do candidato, no fim da carta.
9. **Salve como rascunho.** Não envie.

Depois entregue o link do rascunho e peça ao usuário que revise a posição das assinaturas e
confirme aqui quando estiver pronto para enviar.

---

## Alternativa

Se o DocuSign estiver indisponível ou o fluxo no navegador falhar em qualquer passo, redija um e-mail
pelo conector de e-mail conectado (Gmail ou Microsoft 365) com a carta-proposta anexada e uma nota para enviá-la ao DocuSign à mão.

**Mostre o rascunho ao usuário antes de enviar.** A alternativa não reduz a exigência de
aprovação; é o mesmo ponto de aprovação alcançado por outro caminho.

Se nenhum caminho funcionar, o `.docx` em disco é um resultado completo. Diga que o encaminhamento não
aconteceu e entregue o arquivo.
