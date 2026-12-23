# Armadilhas

Modos de falha conhecidos de cobrar-faturas.

---

**O cliente pagou por cheque ou transferência bancária, o que não aparece no PayPal.**

O cruzamento com o PayPal só pega pagamentos do PayPal. Um cliente que pagou por cheque ou ACH ainda pode aparecer em atraso nas contas a receber. Registre isso no resumo: "Só histórico do PayPal; pagamentos por cheque/ACH não verificados." Deixe o dono confirmar antes de enviar.

---

**As contas a receber do QuickBooks incluem contas internas ou de teste.**

Algumas configurações incluem contas internas de cobrança ou registros de teste nas contas a receber. Antes de redigir, filtre clientes cujo domínio de e-mail seja o do dono e aponte todo nome de cliente que contenha "Test", "Internal" ou "Demo" (ou "Teste", "Interno").

---

**Várias faturas vencidas do mesmo cliente: envie só um e-mail.**

Nunca redija dois lembretes separados para o mesmo cliente em um lote. Junte todas as faturas vencidas em um e-mail com o valor total e a lista de números das faturas. Dois e-mails para a mesma pessoa em um lote parecem desorganização e podem acionar um filtro de spam.

---

**O envio de lembrete pelo PayPal falha para clientes sem conta no PayPal.**

Lembretes do PayPal só funcionam se o cliente tiver uma conta ativa no PayPal. Se o PayPal retornar um erro de envio, passe a colocar um rascunho de e-mail na fila e relate a troca: "O envio pelo PayPal falhou para [cliente]; colocado como rascunho no [aplicativo de e-mail]." Não descarte o lembrete em silêncio.

---

**Stripe e QuickBooks podem ter a mesma fatura.**

Se o Stripe estiver ativo e um cliente aparecer tanto nas contas a receber do QuickBooks quanto nas vencidas do Stripe, pode ser a mesma fatura em dois sistemas. Associe primeiro pelo número da fatura; se não houver número igual, associe por valor + vencimento. Na dúvida, aponte ao dono e envie só um lembrete em vez de dois.

---

**A API do PayPal retorna erros 429 de limite de requisições.**

O conector MCP do PayPal limita requisições com rigor quando a janela de datas pedida é larga. A causa mais comum é consultar 14–30 dias de transações em uma só chamada.

*Correção:* consulte sempre com `transaction_status: S` (só liquidadas) e uma **janela de 7 dias** até hoje. Este é o padrão do fluxo.

*Nova tentativa:* se uma consulta de 7 dias retornar 429, tente de novo imediatamente com uma **janela de 3 dias**. Uma janela menor reduz a resposta e costuma funcionar.

*Alternativa:* se a tentativa de 3 dias também retornar 429, pule todo o cruzamento com o PayPal nesta execução. Marque todo cliente do lote como "PayPal indisponível — verificar manualmente" na tabela-resumo. Siga com a pontuação só pelo QuickBooks. Não omita o aviso em silêncio: o dono precisa saber que o cruzamento foi pulado antes de aprovar qualquer envio.

---

**Os números de fatura do Airwallex não correspondem a nada no sistema contábil.**

O próprio Airwallex numera suas faturas (no estilo `INV-XXXX-0002`). Os números dele não correspondem a uma fatura contábil, mas o número da fatura contábil guardado no `metadata` de cada uma corresponde. Associe primeiro por `metadata`. Quando uma fatura não tem `metadata` (faturas geradas por assinatura muitas vezes não têm), resolva `billing_customer_id` com `retrieve_billing_customer` e associe por cliente mais valor mais vencimento. Nunca coloque o número do próprio Airwallex em um lembrete como número da fatura; a cópia do cliente traz o número contábil.

---

**Faturas anuladas do Airwallex ainda informam `payment_status: UNPAID`.**

Uma fatura anulada mantém `payment_status: UNPAID`, então uma lista filtrada só pela situação de pagamento inclui faturas que ninguém deve. Passe sempre `status: FINALIZED` também (ou descarte toda linha cujo `status` seja `VOIDED`).

---

**O nome da conta no Airwallex pode não corresponder ao nome do negócio.**

`get_account_details` pode retornar uma razão social que não corresponde ao negócio do dono, enquanto o apelido da conta corresponde. Confirme a conta pelo apelido ou pelos identificadores antes de tratá-la como a conta errada; não pare a execução só por causa da razão social.

---

**O Airwallex não consegue enviar um lembrete.**

Não há ferramenta de lembrete ou aviso em uma fatura; a própria habilidade de cobrança do Airwallex diz o mesmo ("no API to email invoices directly"). Todo lembrete com origem no Airwallex sai pelo conector de e-mail do dono, ou volta como texto, com a `hosted_url` da fatura como link de pagamento. A `hosted_url` só existe quando `collection_method` é `CHARGE_ON_CHECKOUT`; uma fatura `OUT_OF_BAND` pode ter só `pdf_url`: use esse link e diga ao dono que o cliente vai pagar por transferência bancária. `create_payment_link` aceita um `shopper_email` que envia o link pelo Airwallex; não o use aqui. O lembrete é a mensagem do dono, na voz do dono, da caixa de e-mail do dono.

---

**Existem dois conectores Airwallex; o dono quer o de produção.**

São dois: **airwallex** (conta de produção, `mcp.airwallex.com/mcp`) e **airwallex-developer** (ambiente de testes mais documentação). O plugin declara o de produção. A orientação do próprio Airwallex é pegar os nomes das ferramentas na lista do servidor conectado em vez de supô-los; então, no primeiro uso, confirme que `list_billing_invoices`, `retrieve_billing_customer` e `create_payment_link` existem com esses nomes e adapte se o servidor de produção os chamar de outra forma. Se o dono conectou o conector de desenvolvedor por engano, todo número é dado de teste: diga isso e pare.
