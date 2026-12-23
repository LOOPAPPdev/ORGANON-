---
name: planejar-folha
description: >
  Roda do começo ao fim a cadeia de segurança da folha: prevê o caixa no período da folha
  com prever-fluxo-de-caixa, ordena e redige lembretes de faturas vencidas com
  cobrar-faturas para cobrir qualquer falta, depois reúne as horas, aponta toda anomalia e
  prepara a folha com preparar-folha. No Gusto, a folha fica preparada para o dono enviar;
  no QuickBooks Payroll, ou sem sistema de folha, o último passo é uma folha de
  conferência validada que o dono digita. Esta cadeia nunca aperta o botão da folha. Usa o
  sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books), com detalhes do Gmail
  ou M365, PayPal, Square, Stripe e Gusto ou QuickBooks Payroll, e recorre a CSVs e horas
  enviadas. Use sempre que a folha for a preocupação: "consigo pagar a folha?", "a folha
  vence sexta", "planeje a folha", "vou ter como pagar a equipe?" ou "preciso rodar a
  folha, mas o dinheiro está curto". Aceita argumentos opcionais de horizonte e data da
  folha.
---

# Planejar a folha

Três habilidades em ordem: saber se a folha está coberta, cobrir a falta se não estiver, e então rodá-la.

Os donos não fazem aqui duas perguntas separadas. "Consigo pagar a folha?" e "rode a folha" são uma só preocupação, e dividi-las em duas sessões é como uma folha acaba digitada às 23h sem ninguém conferir antes o saldo do banco.

Interprete os argumentos:

- `--horizon` (padrão `30`) — janela da previsão em dias: 30, 60 ou 90
- `--payroll-date` (opcional) — a data em que a folha roda; o padrão é a próxima data de pagamento agendada

## Etapa 1 — A folha está coberta? (prever-fluxo-de-caixa)

Acione `prever-fluxo-de-caixa`. Ela é dona do cálculo da previsão, das faixas de confiança e do caminho por CSV; não refaça nada disso aqui.

- **Entra:** o horizonte e a data da folha.
- **Sai:** uma previsão de 30/60/90 dias, alertas de risco nomeados, um resumo na conversa e um XLSX.

Diga o veredito em uma linha antes de qualquer outra coisa: coberta, apertada, ou com falta de um valor citado em uma data citada.

**Aprovação — para onde a cadeia segue.** Se a folha está coberta com folga, pergunte se deve pular a etapa de cobrança e ir direto à folha. Se há uma falta, apresente-a e espere um "veja o que dá para cobrar" explícito antes da Etapa 2.

## Etapa 2 — Cobrir a falta (cobrar-faturas)

Acione `cobrar-faturas`. Ela é dona da ordem, do ajuste de tom e do caminho de envio por tipo de fatura.

- **Entra:** o valor da falta e a data em que ela ocorre, da Etapa 1.
- **Sai:** faturas vencidas em ordem, com um lembrete redigido para cada uma; as emitidas pelo PayPal ficam na fila como envios do PayPal, e as demais como rascunhos de e-mail.

Ligue a ordem de volta à Etapa 1: mostre o que é recebido dentro do horizonte e se isso realmente cobre a falta da folha. Um lembrete que é pago em 45 dias não ajuda em nada uma folha de sexta; diga isso.

**Aprovação — nada é enviado sem aprovação.** Só rascunhos até o dono dizer para enviar, um a um ou em um lote que ele indicar.

## Etapa 3 — Preparar a folha (preparar-folha)

Acione `preparar-folha`. Ela é dona da configuração do período, dos totais de horas, das checagens de anomalia e da sincronização contábil.

- **Entra:** o período da folha, a lista de pessoas e o veredito de caixa da Etapa 1.
- **Sai:** uma folha de conferência pessoa por pessoa, toda anomalia apontada na pessoa a que pertence, os totais e o dinheiro necessário na data de pagamento.

Leve a Etapa 1 adiante em vez de recalculá-la. Quando `preparar-folha` informa se a folha será coberta, usa a previsão que esta cadeia já produziu, mais o que se espera receber com a Etapa 2.

**Aprovação — os alertas, um de cada vez.** `preparar-folha` percorre cada anomalia separadamente. Não as junte em um único "tudo certo?": cada uma é o pagamento de uma pessoa.

**Aprovação — a própria folha.** Com o Gusto conectado, a folha é preparada no Gusto (`preparar-folha` grava os dados aprovados com `update_payroll`; `run_payroll` nunca é chamado). Com o QuickBooks Payroll conectado, o conector tem as leituras, mas nenhuma gravação para preparar a folha, então o resultado é a folha de conferência validada que o dono digita: é o que o conector guarda hoje, não um caminho inferior. A preparação só vale quando a fonte realmente retornou uma lista de pessoas e um calendário: preparar-folha interrompe a preparação quando uma fonte conectada informa funcionários mas não entrega nenhum, e a cadeia então termina na folha de conferência, com isso dito claramente. **Quem envia é o dono.** Sem nenhum dos dois, a entrega é uma folha de conferência validada para digitação manual, e esse é um resultado completo, não reduzido. Isso inclui o caso em que o Gusto informa bloqueios: a folha de conferência herda a lista de bloqueios de `preparar-folha`.

## Etapa 4 — Fechar o ciclo

Um resumo, nesta ordem: o veredito de caixa, o que foi enviado e a quem, a posição projetada se os lembretes derem resultado, e a folha preparada: número de pessoas, total de horas, total bruto, dinheiro que sai da conta, data de pagamento e alertas deixados abertos.

Ray Okonkwo vê isso em quatro linhas: falta de caixa de USD 4,200 no dia 15, três lembretes enviados cobrindo USD 6,800, dois prováveis dentro do prazo, folha preparada para 9 pessoas em USD 18,340, com uma batida faltante ainda aberta no Marcus.

## Saída

**Entregue o resumo da Etapa 4 conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o resumo como página HTML no estilo da casa: o veredito de caixa como bloco de número principal, os lembretes enviados e os recebimentos projetados em tabular-nums, e os totais da folha preparada com uma etiqueta em cada alerta aberto. Dinheiro projetado é rotulado como projetado.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; este resultado é uma só tela que responde a "consigo pagar a folha?".

## Falhas de conector

Se nenhum sistema contábil estiver acessível (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, o que o dono usar), pare e diga isso por categoria: a previsão é a base da cadeia. Se um conector de pagamentos ou o de e-mail (Gmail ou M365) falhar, cite-o e continue com o resto. Se o sistema de folha falhar, passe para a folha de conferência em vez de abortar; o dono ainda recebe uma folha que pode rodar. Quando a folha não puder ser preparada ou sincronizada com a contabilidade (bloqueios, falta de permissão de gravação), diga isso no resumo da Etapa 4 e entregue a folha de conferência com o resumo dos lançamentos para o contador digitar; a checagem de bloqueios de `preparar-folha` decide qual caminho se aplica.

## O que não fazer

- **Não envie a folha.** A cadeia prepara; o dono envia. Isso vale mesmo quando o dono pede para ir em frente.
- **Não envie um lembrete sem aprovação.** Rascunhos até segunda ordem.
- **Não pule a Etapa 1 porque o dono pediu para "só rodar a folha".** A conferência do caixa leva trinta segundos e é a razão desta cadeia.
- **Não recalcule a previsão dentro da Etapa 3.** Um só conjunto de números de caixa, de um só lugar.
- **Não agrupe a revisão das anomalias.** Uma decisão por pessoa, por problema.
- **Não trate a falta de um conector de folha como bloqueio.** A folha de conferência é um caminho previsto. Verifique o QuickBooks Payroll antes de concluir que não há fonte de folha; um negócio no QuickBooks muitas vezes o tem sem ter o Gusto.
- **Não prometa dinheiro a receber como se já tivesse entrado.** Projetado é projetado; rotule.
- **Não reproduza o SSN, a data de nascimento, o endereço residencial ou o número bancário de ninguém** em nenhuma saída da cadeia (`../../compartilhado/dados-pessoais.md`).

## Depois da cadeia

A folha está coberta, os lembretes saíram e a folha está preparada para o dono enviar. O próximo passo natural é "pague as contas": `/pagar-contas` cuida do lado dos fornecedores com a mesma posição de caixa na tela. Também por perto: "previsão de caixa" (`prever-fluxo-de-caixa`), para acompanhar a posição conforme os lembretes derem resultado, e "feche o mês" (`/fechar-o-mes`), quando o período terminar. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
