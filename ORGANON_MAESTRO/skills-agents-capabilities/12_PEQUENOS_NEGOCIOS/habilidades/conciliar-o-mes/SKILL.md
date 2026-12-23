---
name: conciliar-o-mes
description: >
  Concilia o sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) com os
  repasses do PayPal, Shopify, Square e Stripe, aponta transações que precisam de atenção,
  duplicidades suspeitas e comprovantes faltantes, depois escreve uma narrativa do
  resultado em português simples e exporta um pacote de fechamento (xlsx e PDF de uma
  página). É o primeiro elo do comando /fechar-o-mes; pedidos para fechar o mês ou a
  contabilidade vão para lá, e o comando roda esta habilidade antes de atualizar a
  previsão e distribuir o pacote. Use esta habilidade diretamente só quando o dono quiser
  apenas a conciliação, sem nova previsão nem distribuição: "só concilie, sem pacote", "o
  que falta na contabilidade", "aponte as duplicidades e os comprovantes faltantes" ou
  "escreva a narrativa do resultado deste mês".
---

# Preparação do fim do mês

## Início rápido

Conecte o sistema contábil e pelo menos um processador de pagamentos e diga "vamos
fechar o mês." Claude conduz você por cada etapa da lista e para à espera da
sua resposta em cada ponto de aprovação antes de seguir.

Qualquer sistema contábil conectado roda o fechamento. Cada um tem um arquivo de referência com as leituras e
o sinal de "precisa de atenção": [referencias/conciliar-quickbooks.md](referencias/conciliar-quickbooks.md),
[referencias/conciliar-xero.md](referencias/conciliar-xero.md),
[referencias/conciliar-zoho-books.md](referencias/conciliar-zoho-books.md); NetSuite e MYOB
estão em [referencias/fontes-v2.md](referencias/fontes-v2.md). Os sistemas contábeis são equivalentes
(`../../compartilhado/neutralidade-de-conectores.md`): se dois estiverem conectados, pergunte qual guarda a
contabilidade que está sendo fechada, leia o outro só pelo que apenas ele guarda e nunca some um
número entre os dois.

Todo valor fica na moeda do negócio (`../../compartilhado/moeda-e-pais.md`).
Os limites abaixo (0.50, 0.01, 25) estão nessa moeda.

Se faltar um conector, Claude recorre a pedir uma exportação em CSV; não
pula uma etapa em silêncio.

## Fluxo de trabalho

Percorra estas etapas na ordem. Cada etapa tem um estado de conclusão; não avance
até a etapa atual estar resolvida.

### Etapa 1 — Combinar o mês-alvo

Pergunte ao usuário que mês fechar. Use o mês-calendário anterior como padrão se ele não
especificar. Confirme antes de puxar qualquer dado.

### Etapa 2 — Puxar o resultado e o registro do sistema contábil

Busque:
- O relatório de resultado do mês-alvo (receita, CMV, margem bruta, despesas
  operacionais, lucro líquido)
- O registro, como o arquivo de referência do sistema contábil o define. QuickBooks: a
  lista de transações, toda linha de receita e despesa. Xero: contas, faturas e a
  fila de transações bancárias, com esse escopo declarado no pacote. Zoho Books: faturas,
  despesas e pedidos de compra, com o próprio resultado vindo de uma exportação, porque o
  conector não tem endpoint de relatórios.

Sinalize de imediato, usando o sinal de "precisa de atenção" do próprio sistema contábil:
- **QuickBooks** — linhas sem categoria ("Uncategorized", em branco, "Ask My Accountant")
  e a marca Needs Review dele
- **Xero** — linhas bancárias ainda não conciliadas no fim do mês
- **Zoho Books** — a contagem `uncategorized_transactions` em cada conta bancária

Apresente a contagem ("14 transações precisam de atenção") e liste-as para o usuário
resolver no sistema contábil antes de prosseguir. Não avance com itens em aberto, a menos que o
usuário diga explicitamente "pule por enquanto."

Veja [referencias/conciliar-quickbooks.md](referencias/conciliar-quickbooks.md),
[referencias/conciliar-xero.md](referencias/conciliar-xero.md) e
[referencias/conciliar-zoho-books.md](referencias/conciliar-zoho-books.md) para a correspondência
de campos e as notas de API.

### Etapa 3 — Puxar os repasses dos processadores de pagamento

Busque os relatórios de liquidação do PayPal, Square, Stripe ou Shopify, os que estiverem
conectados, do mesmo mês-calendário.

**Verifique primeiro o extrato bancário automático.** Quando um processador repassa por um extrato bancário integrado, o
repasse já é uma linha do sistema contábil, e a questão é se ela foi associada.
Encontre as linhas bancárias não conciliadas que citam um processador e liste-as por processador como os
itens de ação antes de fazer qualquer correspondência por CSV. Isso vale para todo sistema contábil com
extrato integrado e estado de conciliação: o caso usual no Xero, e as linhas de extrato
do QuickBooks quando o conector as expõe. O MYOB não guarda o lado bancário, e o Zoho Books expõe
saldos, mas nenhuma lista de transações bancárias; então um fechamento no MYOB ou no Zoho Books vai direto para
a correspondência por CSV abaixo.

**Compare líquido com líquido, ou toda linha parecerá quebrada.** O sistema contábil registra o depósito
bancário líquido; o relatório do processador mostra a venda bruta. Compare os dois diretamente e toda
linha mostra uma diferença do tamanho exato da tarifa. Use o **repasse líquido** do processador
(bruto menos tarifas); veja [referencias/armadilhas.md](referencias/armadilhas.md).

Compare cada depósito de liquidação com a linha de depósito bancário do sistema contábil:
- **Correspondência** — valor e data coincidem em até 2 dias → marque como conciliado
- **Diferença < 0.50** — arredondamento/tarifa; anote, mas não sinalize
- **Diferença ≥ 0.50** — sinalize com o valor da diferença
- **Existe a liquidação, não há depósito no sistema contábil** — sinalize como "ausente no sistema contábil"
- **Existe o depósito no sistema contábil, não há liquidação** — sinalize como "depósito fora dos dados do processador"

Veja [referencias/repasses-do-paypal.md](referencias/repasses-do-paypal.md) para a
correspondência de campos dos relatórios de liquidação (PayPal, Square, Stripe) e
[referencias/fontes-v2.md](referencias/fontes-v2.md) para o Shopify.

### Etapa 4 — Detectar duplicatas suspeitas

Percorra o registro em busca de prováveis cobranças ou depósitos duplicados. Sinalize uma transação como
duplicata suspeita quando **os três** coincidirem:
- O mesmo valor (até 0.01 de diferença)
- O mesmo nome de fornecedor ou cliente
- Lançadas com até 5 dias corridos de intervalo

Percorra o que o sistema contábil de fato guarda. No QuickBooks é a lista de transações,
com as linhas divididas agrupadas antes pelo ID da transação. No Xero, uma conta digitada duas vezes gera dois
documentos em aberto e nenhuma linha bancária, então percorra contas e faturas (mesmo contato, mesmo
total, em até 5 dias, as duas em aberto ou uma paga dentro da janela) em vez de linhas
bancárias; a correspondência está em [referencias/conciliar-xero.md](referencias/conciliar-xero.md).
O Zoho Books tem o mesmo formato: percorra faturas e despesas como documentos
([referencias/conciliar-zoho-books.md](referencias/conciliar-zoho-books.md)).

Apresente os pares sinalizados ao usuário. Ele decide se cada um é legítimo (por exemplo, uma
assinatura semanal recorrente) ou uma duplicata real a anular.

**A janela de 5 dias é um filtro, não uma garantia.** Ela pega a mesma cobrança digitada
duas vezes sem afogar o dono em contas semanais recorrentes, mas um pagamento em dobro de verdade
com três semanas de intervalo passa. Diga o que foi percorrido ("repetições em até 5 dias") e
amplie a janela para um fornecedor de que ele desconfie, em vez de dar tudo como limpo.

Veja [referencias/armadilhas.md](referencias/armadilhas.md) para os padrões comuns de falso positivo
e como distingui-los.

### Etapa 5 — Verificação de comprovantes

Verifique primeiro o sistema contábil: um anexo na transação conta como comprovante registrado
(`AttachmentCount` no QuickBooks; `has_attachments` no Xero, devolvido só com
`include_line_items=true`; `has_attachment` em faturas e despesas do Zoho Books). Depois,
se o conector Desktop estiver disponível, percorra a
pasta de comprovantes (pergunte o caminho ao usuário; padrão `~/Documents/Receipts`) do
mês-alvo.

Para cada transação de despesa acima de 25 sem documento anexado:
- Procure um arquivo de comprovante correspondente (valor ± 0.50 e data em até 3 dias)
- **Encontrado** → anote como "comprovante registrado"
- **Não encontrado** → sinalize como "comprovante ausente"

Liste os comprovantes ausentes. O usuário pode fornecer o arquivo ou marcar como "comprovante não exigido"
(por exemplo, um débito automático recorrente sem comprovante).

Se o conector Desktop não estiver disponível, peça ao usuário que confirme de quais despesas tem
comprovante; não pule esta etapa em silêncio.

### Etapa 5a — Conferência cruzada da folha

Roda só quando há um conector de folha conectado (Gusto ou QuickBooks Payroll, equivalentes,
o que estiver conectado). Senão, pule e diga que o pacote não traz coluna de folha.

Puxe o que de fato foi pago no mês, só totais:

- **Gusto** — `list_payrolls` com `include=totals`, mantendo as folhas cujo
  `check_date` cai no mês-alvo. De cada `totals`: `gross_pay`,
  `employer_taxes`, `employee_taxes`, `net_pay`. Depois `list_contractor_payments` no
  mesmo intervalo de datas com `group_by_date=true`, usando `total.wages` e
  `total.reimbursements`. Os totais de prestadores cobrem só prestadores dos EUA; diga isso na
  nota de rodapé do pacote.
- **QuickBooks Payroll** — `qbo_payroll_get_company_last_payroll_run` para a
  execução mais recente; as execuções anteriores do mês vêm da exportação do resumo da folha.
  (Confirme antes do primeiro fechamento.)

Confira com o sistema contábil: pagamento líquido mais impostos do empregador mais salários de prestadores devem
aparecer como as linhas de despesa de folha do mês. Uma diferença acima de 0.50 é um item de
conciliação: em geral uma execução lançada no mês errado ou um lançamento de folha ainda não feito.

**Só totais, nunca pessoas.** O pacote traz os totais do mês e a contagem de
execuções. Nenhum nome de funcionário, taxa ou valor por pessoa sai do conector: isso são
dados de folha, e o lugar deles é `preparar-folha`. Veja
[referencias/fontes-v2.md](referencias/fontes-v2.md) para a correspondência de campos.

### Etapa 6 — Ponto de aprovação do dono

Apresente um resumo antes de ir adiante:

```
Precisa de atenção (sem categoria ou não conciliado):  X de X resolvidos
Diferenças de liquidação:                              X sinalizadas, X resolvidas
Duplicatas suspeitas:                                  X sinalizadas, X liberadas
Comprovantes ausentes:                                 X pendentes
Conferência cruzada da folha:                          bate / diferença de X / sem conector de folha
```

Pergunte: "Posso escrever o resumo do resultado e exportar o pacote de fechamento?"

**Não prossiga para as Etapas 7–8 sem confirmação explícita.**

### Etapa 7 — Escrever a narrativa do resultado

Escreva um resumo do mês em linguagem simples, do tipo que um dono dividiria com o
cônjuge ou o contador, não um memorando de diretor financeiro. Mire em 150–250 palavras.

Estrutura:
1. **Manchete** — uma frase: "Março fechou com AUD 12,400 líquidos, alta de 6% sobre fevereiro." Código da moeda, nunca um símbolo solto.
2. **Receita** — o que puxou o número; cite produtos, serviços ou clientes se
   os dados mostrarem concentração.
3. **Margem bruta** — se ela se manteve, subiu ou encolheu, e o principal motivo.
4. **Principais despesas** — toda linha que mudou mais de 10% sobre o mês anterior ou está fora da
   faixa normal; uma frase cada.
5. **Resultado final** — lucro líquido comparado ao mês anterior; pergunte se há uma meta para comparar.
6. **Lista de atenção** — 1–3 coisas a acompanhar no próximo mês.

Evite jargão; defina tudo que não for linguagem simples ("MoM" = sobre o mês anterior).

Veja [referencias/exemplos/narrativa-do-resultado.md](referencias/exemplos/narrativa-do-resultado.md) para um
exemplo resolvido.

### Etapa 8 — Exportar o pacote de fechamento

Produza dois arquivos:

**`close-packet-[YYYY-MM].xlsx`** — três abas, quatro quando há um conector de folha conectado:
- `Resultado` — os dados de resultado do sistema contábil, formatados
- `Conciliação` — transações correspondidas e sinalizadas lado a lado
- `Itens de ação` — todo alerta pendente (sem categoria, comprovantes ausentes etc.)
- `Folha` — os totais da Etapa 5a ao lado da despesa de folha do sistema contábil, com a diferença

**`close-packet-[YYYY-MM]-summary.pdf`** — uma página:
- Mês e nome do negócio no topo
- Números principais (receita, % de margem bruta, lucro líquido)
- A narrativa do resultado da Etapa 7
- Contagem de itens de ação em aberto, se houver

Salve os dois na área de trabalho (ou em um caminho que o usuário indicar). Confirme onde os arquivos ficaram.

Veja [referencias/formato-do-pacote-de-fechamento.md](referencias/formato-do-pacote-de-fechamento.md) para as
especificações das colunas e os detalhes do layout do PDF.

Entregue também o fechamento como página, conforme a preferência de saída salva do dono;
nunca use um arquivo markdown como padrão. Verifique a `Preferência de saída` do bloco
`## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o fechamento como página HTML no
  estilo da casa, somado ao resumo na conversa e aos arquivos, nunca no
  lugar deles. Receita, porcentagem de margem bruta e lucro líquido são blocos de número
  com a variação sobre o mês anterior como linha de contexto; os resultados da
  conciliação são uma tabela com valores em tabular-nums; cada alerta leva uma etiqueta
  de situação: good para conciliado, warn para comprovantes ausentes e itens sem
  categoria, critical para diferenças de liquidação não resolvidas e duplicatas; a
  narrativa do resultado e a lista de itens em aberto ganham um painel cada.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse. O xlsx e o PDF do pacote mantêm os próprios
  formatos.
- **O melhor para a habilidade:** use o artefato visual; o fechamento é revisado na
  tela antes de o pacote ir ao contador.

### Etapa 9 — Depois do fechamento

Diga em uma linha o que fechou e o que ainda está em aberto. Depois ofereça o próximo passo
mais relevante, mais no máximo outros dois por perto:

- "Previsão de caixa" roda `prever-fluxo-de-caixa` com os números recém-fechados.
- "Monte um relatório" roda `criar-relatorio` para publicar e distribuir o pacote.
- "Impostos" roda `/preparar-impostos` quando o fim do trimestre ou do ano está perto; só é oferecido quando o
  contexto do negócio diz que País é EUA, já que a conta de impostos dessa sequência é federal dos EUA.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## Pontos de aprovação

- **Nunca rode a conciliação em um mês já declarado.** Confirme que a contabilidade ainda está
  aberta antes de puxar dados.
- **Nunca anule nem modifique diretamente uma transação do sistema contábil.** Mostre os alertas; o dono
  faz as mudanças no sistema contábil.
- **Sempre pare na Etapa 6** antes de produzir as saídas. Alertas não resolvidos precisam ser
  reconhecidos ou pulados explicitamente.
- **Nunca reproduza pagamento por pessoa, SSNs ou números bancários** no pacote de fechamento
  além dos totais dos lançamentos (`../../compartilhado/dados-pessoais.md`).

## Quando falta um conector

| Conector ausente | Alternativa |
|---|---|
| QuickBooks | Peça **duas exportações separadas**: o relatório Profit & Loss e o relatório Transaction Detail by Account. Um arquivo não traz os dois; pedir "uma exportação do QB" rende um deles e uma segunda ida e volta |
| Xero | Peça **duas exportações**: o relatório Profit and Loss e o relatório Account Transactions com todas as contas selecionadas, mais a contagem de linhas não conciliadas da tela de conciliação bancária, que nenhuma exportação traz |
| NetSuite ou MYOB | Peça o resultado e o detalhe de transações do mês como duas exportações; o MYOB não guarda saldos bancários, então o lado bancário vem de um extrato |
| Zoho Books | Mesmo conectado, peça a exportação **Profit and Loss** (sem endpoint de relatórios) e um **extrato bancário** (sem lista de transações bancárias); o registro e a contagem de itens sem categoria vêm do conector. Não conectado: acrescente a exportação Account Transactions |
| Processador de pagamentos | Peça um CSV de liquidação do site do processador. Ele precisa trazer a coluna de tarifas, não só o valor bruto, ou a comparação líquido com líquido da Etapa 3 não pode ser feita |
| Processador de pagamentos conectado, mas que devolve zero repasses no período | Trate como lacuna de dados, não como um zero limpo. Diga que o conector não devolveu nada para o mês, peça o mesmo CSV de liquidação (com a coluna de tarifas) e cite a lacuna no relatório em vez de conciliar com um conjunto vazio |
| Conector de folha (Gusto, QuickBooks Payroll) | Pule a Etapa 5a. O pacote não tem aba Folha e o resumo diz "sem conector de folha"; as linhas de despesa de folha do sistema contábil ainda aparecem no resultado, sem conferência |
| Desktop (comprovantes) | Peça ao usuário que confirme a situação do comprovante de cada despesa sinalizada |

## Mais fontes

Leia `referencias/fontes-v2.md` para a correspondência:

- **Shopify** — conciliação de repasses como frente de primeira classe. Pedidos, repasses e tarifas entram cada um de um jeito, e isso é uma fonte comum de diferenças sem explicação
- **NetSuite** — um sistema contábil oficial, comum na ponta maior do segmento; relatórios e SuiteQL fornecem o resultado e o registro
- **Xero** — um sistema contábil oficial com formato de registro próprio (contas, faturas, fila bancária) e sinal de atenção próprio (linhas bancárias não conciliadas); correspondência em `referencias/conciliar-xero.md`
- **MYOB** — resultado e saldos a receber/a pagar; sem saldos bancários, então o lado bancário do fechamento vem de um extrato
- **Zoho Books** — um sistema contábil oficial com registro por documentos (faturas, despesas, pedidos de compra), saldos bancários com a contagem de itens sem categoria como sinal de atenção e sem endpoints de relatórios ou de extrato, então o resultado e a correspondência de repasses vêm de exportações; correspondência em `referencias/conciliar-zoho-books.md`
- **Ramp, Expensify** — detalhe de cartões e despesas, que fecha a lacuna entre o que foi gasto e o que foi classificado
- **Gusto, QuickBooks Payroll** — a folha que de fato rodou: pagamento bruto, impostos do empregador, pagamento líquido e pagamentos a prestadores como totais do mês, para que a Etapa 5a concilie a despesa de folha do sistema contábil com o que foi pago e não com o que foi planejado. Só totais; nenhum dado por pessoa entra no pacote

A mesma sequência de fechamento, o mesmo pacote. Mais fontes conciliadas.

**Os campos de resumo do QuickBooks mentem.** Leia `../../compartilhado/armadilhas-de-relatorios-quickbooks.md` antes de citar qualquer total de um objeto de resumo do QuickBooks: o resumo de contas a pagar por idade abate créditos de fornecedores nas faixas e pode mostrar um valor vencido negativo, e o resumo de resultado pode informar despesas como zero apesar de linhas reais. Some as linhas ou use a chamada de detalhe.

## Arquivos de referência

- [referencias/conciliar-quickbooks.md](referencias/conciliar-quickbooks.md) — correspondência de campos
  do QB, paginação da API, problemas comuns de dados
- [referencias/conciliar-xero.md](referencias/conciliar-xero.md) — definição do registro no Xero,
  sinal de linha não conciliada, busca de duplicatas por documento, anexos
- [referencias/conciliar-zoho-books.md](referencias/conciliar-zoho-books.md) — definição do registro no Zoho
  Books, sinal da contagem sem categoria, o que precisa de exportação
- [referencias/repasses-do-paypal.md](referencias/repasses-do-paypal.md) — estrutura dos relatórios de
  liquidação do PayPal, Square e Stripe
- [referencias/formato-do-pacote-de-fechamento.md](referencias/formato-do-pacote-de-fechamento.md) — especificações das
  colunas do xlsx, layout do PDF, convenção de nomes de arquivos
- [referencias/armadilhas.md](referencias/armadilhas.md) — falsos positivos de duplicatas, transações
  divididas, casos-limite de mês parcial
- [referencias/exemplos/narrativa-do-resultado.md](referencias/exemplos/narrativa-do-resultado.md) — exemplo
  resolvido de narrativa do resultado

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
