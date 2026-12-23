# Mais fontes

Mais faturas no alcance. O mesmo ajuste de tom, os mesmos pontos de aprovação.

---

## Fontes de contas a receber

Sistemas contábeis são equivalentes (`../../../compartilhado/neutralidade-de-conectores.md`): o que estiver conectado é a fonte de contas a receber. Se houver dois conectados, pergunte qual guarda as faturas e cite-o.

| Fonte | Observações |
|---|---|
| MYOB | Saldos em aberto por cliente, com alertas de risco, mais os prazos padrão de pagamento. Só leitura, três anos fiscais de histórico |
| NetSuite | Contas a receber por idade por relatórios e SuiteQL |
| QuickBooks | Relatório de contas a receber por idade com datas das faturas, vencimentos e dias em aberto |
| Xero | Recebíveis por idade por contato (`get_aged_receivables`) com detalhe das faturas |
| Zoho Books | `list_invoices` com `status=overdue` (ordene por `due_date`): cada linha traz `due_days`, `balance`, `customer_name`, `email`, `reminders_sent`, `last_reminder_sent_date` e a `invoice_url` hospedada para colocar no lembrete. `list_contacts` com `filter_by=Invoice.OverDue` dá o total por cliente. Sem ferramenta de envio de lembrete: os lembretes vão para o conector de e-mail ou voltam como texto, como no MYOB |
| PayPal | Faturas e prazos de repasse |
| Stripe | Faturas vencidas e cobranças de assinatura com falha. Puxe sempre que estiver conectado |
| Airwallex | `list_billing_invoices` com `status: FINALIZED` e `payment_status: UNPAID`. Cada linha traz `amount_due`, `currency`, `due_at`, `days_until_due`, `billing_customer_id` e a página de pagamento `hosted_url` para colocar no lembrete. O Airwallex atribui um `number` próprio (`INV-XXXX-0002`) que não corresponde a nada no sistema contábil: associe pelo número da fatura contábil em `metadata` quando a fatura foi criada com um; senão, por cliente (`retrieve_billing_customer` em `billing_customer_id` para nome e e-mail) mais valor mais vencimento. Faturas `VOIDED` ainda informam `UNPAID`; o filtro de status as descarta. `hosted_url` só existe em faturas `CHARGE_ON_CHECKOUT`; uma fatura `OUT_OF_BAND` (transferência bancária) pode trazer só `pdf_url`. Sem ferramenta de envio de lembrete: os lembretes vão para o conector de e-mail com o link de pagamento no corpo |

**Puxe de toda fonte conectada e depois remova duplicidades.** A mesma fatura pode aparecer no sistema contábil e no processador. Associe por cliente mais valor mais data e prefira a versão do sistema contábil: é o que a contabilidade do dono diz.

**O MYOB dá o saldo, não a pessoa.** Ele retorna nomes de clientes e quanto devem, sem e-mail nem telefone. Associe cada nome a um contato no Gmail, no Microsoft 365 ou no CRM antes de redigir e, quando não houver correspondência, diga isso pelo nome ("três clientes da lista não têm e-mail registrado") em vez de retirá-los da execução sem avisar.

O MYOB é também a única fonte de contas a receber que não consegue enviar. Todo lembrete com origem no MYOB vai para o conector de e-mail ou volta como texto.

---

## A checagem de pago nos últimos 14 dias

Esta checagem roda em todo processador conectado, não só no PayPal.

Um cliente que pagou pelo Stripe na sexta e recebe um lembrete do QuickBooks na segunda é a falha mais prejudicial desta habilidade. É constrangedor, parece descuido e atinge os clientes que pagam em dia.

Confira as liquidações de PayPal, Stripe, Square e Shopify antes de redigir qualquer coisa. Se alguma mostrar um pagamento recente, marque como "possivelmente paga — verificar" em vez de redigir.

Janela: 14 dias para toda fonte, exceto o PayPal, consultado em 7 dias (3 em nova tentativa por limite), porque janelas maiores acionam os erros 429 dele. Diga no resumo quando o PayPal rodou com a janela curta.

Chave de associação: e-mail quando tanto o sistema contábil quanto o processador ou a loja o expõem; senão, nome, marcado como "associado só pelo nome — verificar" na tabela. O registro de cliente de um processador e o de um sistema contábil para a mesma pessoa costumam diferir na forma do nome; o e-mail é a chave estável.

A checagem do Airwallex é o próprio `payment_status` da fatura: uma fatura do Airwallex que mostra `PAID` enquanto o sistema contábil ainda traz o saldo é "possivelmente paga — verificar". Uma chamada de lista, sem janela de datas.

---

## Envio

| Caminho | Quando |
|---|---|
| PayPal | A fatura nasceu no PayPal. Envia diretamente, com aprovação |
| Stripe | O lembrete do próprio Stripe, com aprovação |
| Airwallex | Sem ferramenta de envio (o Airwallex Billing não tem API para enviar fatura por e-mail). O lembrete sai pelo conector de e-mail (ou como texto) com a `hosted_url` da fatura como link de pagamento, ou `pdf_url` quando não há página hospedada. Para uma fatura que só existe no sistema contábil, o dono pode pedir um link: `create_payment_link` com `title`, `amount`, `currency`, `reference` e `metadata` com o número da fatura contábil, sem `shopper_email`. Gerado dentro da aprovação do lote, nunca por conta própria |
| Gmail ou Microsoft 365 | Todo o resto: coloca um rascunho real na caixa de e-mail do dono |
| Só rascunho | Sem conector de e-mail. Texto formatado para colar |

Colocar na fila do próprio aplicativo de e-mail do dono é uma melhora real em relação a devolver texto. Cai na pasta de rascunhos onde ele já trabalha e mantém o histórico da conversa intacto.

---

## Voz

Os lembretes saem no nome do dono. Leia [o perfil de voz compartilhado](../../../compartilhado/perfil-de-voz.md) antes de redigir.

Duas coisas separadas atuam aqui, e as duas importam:

- `ajuste-de-tom.md` decide **quão firme** é a mensagem, pelo histórico de pagamento
- O perfil de voz decide **como ela soa**

Um lembrete com a firmeza certa que não soa como o dono ainda acaba reescrito à mão, que é o resultado que a habilidade existe para evitar.

---

## O que não muda

- Nada é enviado sem aprovação explícita, um lote por vez
- Nenhum lembrete para quem não está em um relatório de contas a receber. Nunca de memória
- Bons pagadores recebem o tom gentil, quem atrasa com frequência recebe o firme, e a pontuação não muda
- Sem nenhum conector ainda funciona: entra um CSV de contas a receber, saem lembretes redigidos
