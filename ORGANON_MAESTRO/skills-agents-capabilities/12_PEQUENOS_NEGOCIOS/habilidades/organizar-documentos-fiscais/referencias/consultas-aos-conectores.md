# Guia de consultas aos conectores

Como puxar os dados certos de cada conector em cada modo. Os sistemas contábeis são equivalentes
(`../../../compartilhado/neutralidade-de-conectores.md`): use o que estiver conectado. Os dois modos são de
imposto federal dos EUA; a verificação de país da Etapa 0 da habilidade roda antes de tudo isto.

---

## Xero — Modo trimestral (resultado)

`get_profit_and_loss` de 1 de janeiro até o último dia do trimestre concluído
mais recente. Registre os mesmos três números do caminho do QuickBooks: total de receitas, total
de despesas, lucro líquido.

Leia antes `get_organisation_info` se o contexto do negócio não tiver Country ou Currency:
ele devolve os dois, mais a moeda base em que está o resultado. `get_organisation_financial_year`
devolve o fim do exercício; uma organização dos EUA no ano-calendário é o caso para o qual este caminho foi
construído, e um exercício fora do ano-calendário muda que meses o "acumulado" cobre: resolva as
datas uma vez e diga em que base está a estimativa.

**Confirme cada nome de ferramenta desta seção antes da primeira execução real.**

---

## Xero — Modo anual (pagamentos a prestadores)

Duas leituras, nesta ordem:

1. **`get_1099_report_summary`** — para uma organização dos EUA, o Xero já calcula a
   visão do 1099: beneficiários, totais do ano e a situação do identificador fiscal do contato. É a
   saída esperada do Caminho 2 em uma chamada. Use-a como lista de candidatos e pule para a
   verificação do W-9.
2. **`get_bills`** com `include_line_items=true`, situação `PAID`, agrupado por
   `contact.name` — quando o resumo não estiver disponível ou para conferi-lo. **Atribua
   cada conta ao ano em que foi paga, não ao ano da data dela:** os totais do 1099 são por
   data de pagamento, então uma conta datada de dezembro e paga em janeiro pertence ao ano
   seguinte. Leia a data de pagamento nos pagamentos da conta (ou em `fully_paid_on_date`, onde
   o conector o expuser), puxe contas dos dois anos-calendário em volta da virada
   e some por contato e por ano de pagamento. Exclua contas classificadas como mercadorias, reembolsos e
   transferências.

Para cada contato, registre: nome, identificador fiscal presente ou não (o sinal do W-9), total pago,
datas de pagamento. O cadastro de contato do Xero tem um campo de número fiscal; vazio significa sem W-9
registrado.

Exemplo resolvido, só o formato:

```
Resumo 1099 do Xero, ano fiscal 2025:
  Rivera Design Co        USD 14,200   identificador fiscal registrado
  M. Okafor               USD  2,850   sem identificador fiscal — coletar W-9
  Northgate Electrical    USD    580   abaixo do limite — lista de quase no limite
```

Daqui em diante, a mesma lógica de agregação, limite e W-9 de qualquer outra fonte.

---

## QuickBooks — Modo trimestral (resultado)

Puxe um relatório **Profit & Loss** do período de 1 de janeiro até o último dia do trimestre concluído mais recente.

Campos principais a registrar:
- `Total Income` (receita bruta)
- `Total Expenses` (todas as despesas operacionais)
- `Net Ordinary Income` (= receita − despesas; é a base do cálculo do imposto)

Se o QuickBooks devolver várias categorias de receita/despesa, some-as. Você quer o número
único de lucro líquido da última linha.

**Se o QuickBooks do usuário estiver em regime de caixa**, use-o. Se for competência, observe isso na saída:
o contador deve confirmar que regime usar para os impostos estimados.

---

## QuickBooks — Modo anual (pagamentos a prestadores)

Puxe todos os **pagamentos de contas e cheques** a fornecedores do ano fiscal completo (1 de jan – 31 de dez).

Filtre por:
- Tipo de fornecedor = "1099 eligible" (se o usuário marcou os fornecedores no QuickBooks)
- OU qualquer fornecedor cuja categoria seja: consultoria, mão de obra contratada, subcontratado, autônomo, design, jurídico, contabilidade, marketing, alocação de pessoal (em inglês: consulting, contract labor, subcontractor, freelance, design, legal, accounting, marketing, staffing)

Para cada cadastro de fornecedor, registre:
- Nome do fornecedor (razão social, se disponível)
- EIN / SSN (do perfil do fornecedor: indica W-9 registrado)
- Total de pagamentos no ano
- Datas e valores dos pagamentos (para conferência cruzada)
- Tipo de fornecedor / marca de elegibilidade ao 1099

**Problema comum:** muitos usuários do QuickBooks não marcam fornecedores como elegíveis ao 1099. Se
`1099 eligible` devolver poucos resultados ou nenhum, puxe TODOS os fornecedores com totais
significativos e deixe o usuário / contador classificá-los. Observe isso na saída.

### Quando o conector devolve totais sem detalhe por beneficiário

Tente primeiro o conector ao vivo, depois recorra à alternativa. Três passos:

1. **Tente o conector ao vivo.** Tente puxar registros de pagamento por fornecedor pelo
   MCP do QuickBooks. Se ele devolver registros individuais com nome, valor e categoria de
   conta, use-os diretamente e pule o resto desta seção.

2. **Detecte uma resposta só agregada.** Se a resposta trouxer só totais por
   categoria ("Contract labor: USD 7,500", sem detalhe por beneficiário), o conector não
   aceita consultas por fornecedor nesta conta. Peça uma exportação:

   > "O QuickBooks devolveu só dados resumidos — preciso do detalhe por beneficiário para montar sua
   > lista de 1099. Exporte um relatório **Transaction List by Vendor** (QuickBooks → Reports →
   > Expenses → Transaction List by Vendor, filtrado para este ano fiscal) e envie o CSV
   > aqui. Eu o processo automaticamente."

3. **Processe o CSV.** Faça a correspondência das colunas: nome do beneficiário, valor, data, forma de pagamento e
   situação de EIN/SSN. Daí em diante, a lógica de agregação e de limite é idêntica, seja
   qual for a fonte dos dados.

Se o MCP do QuickBooks passar a expor diretamente registros de pagamento a fornecedores, o passo 1 simplesmente
funciona e a alternativa é pulada. A habilidade não precisa mudar: a ordem de tentar primeiro
já resolve.

---

## PayPal — Modo anual

Puxe todos os **pagamentos "Goods & Services" enviados** (não recebidos) no ano fiscal.

Campos principais:
- Nome / e-mail do destinatário
- Valor total por destinatário (agregado do ano)
- Tipo de transação = "Payment" ou "Business Payment"
- Data

**Exclua:** pagamentos pessoais ("Friends & Family"), reembolsos, contestações, transferências
para contas próprias.

**Nota do 1099-K:** o PayPal emite o próprio 1099-K a todo destinatário que recebe ≥ USD 600
em pagamentos de bens e serviços. Sinalize isso na saída: o contador determina se
o negócio também precisa emitir um 1099-NEC ou pode contar com o 1099-K do PayPal.

---

## Stripe — Modo anual

Puxe todas as **transferências para contas externas** (repasses a prestadores, não repasses ao banco do
próprio dono do negócio).

Campos principais:
- Nome / ID do destinatário
- Total transferido por destinatário no ano
- Descrição / metadados do pagamento (para confirmar que são por serviços)

**Exclua:** repasses do Stripe para a conta bancária do próprio negócio.

**Nota do 1099-K:** igual ao PayPal: o Stripe emite 1099-K a prestadores acima do
limite. Sinalize e deixe para o contador.

---

## Square — os dois modos

O Square é equivalente ao PayPal e ao Stripe na categoria de pagamentos e guarda menos do que
esta habilidade precisa. Diga o que ele não consegue fazer, em uma linha, e siga em frente.

**Modo trimestral:** o resultado vem do sistema contábil, não do Square. A lista de pagamentos
do Square (todos os locais — `ListPayments` sem `location_id` devolve só o principal)
dá os recebimentos brutos de cartão do período, úteis só como conferência de que a linha
de receita do sistema contábil não está sem um local. Nunca a use no lugar do resultado.

**Modo anual:** o Square não expõe pelo conector nenhum pagamento *a* terceiros:
os repasses dele vão para o banco do próprio negócio, e o pagamento de prestadores fica no Square
Payroll, que o conector não alcança. O Square não contribui com nada para a lista de 1099-NEC.
Diga isso pelo nome na seção Fontes em vez de deixá-lo de fora em silêncio.

**Nota do 1099-K:** como PayPal e Stripe, o Square emite um 1099-K ao *negócio* pelos
recebimentos de cartão acima do limite. Isso é a declaração de renda do próprio negócio, não a de
um prestador; observe para o contador, para que os recebimentos brutos da declaração conciliem com os
processadores.

---

## Ramp — os dois modos

Transações de cartão com classificação contábil e por categoria, contas de fornecedores com histórico de aprovação,
cadastros de fornecedores e reembolsos.

- **Modo trimestral:** gastos de cartão por categoria, para o lado das despesas da estimativa. Tudo que ainda não foi sincronizado com o sistema contábil é gasto que o resultado desconhece: cite como ajuste em vez de incorporá-lo em silêncio.
- **Modo anual:** cadastros de fornecedores e contas ajudam a confirmar uma lista de beneficiários montada a partir do sistema contábil. O Ramp é uma conferência, não a fonte da verdade.

O Ramp pode aprovar contas e marcá-las como prontas para sincronizar. **Nada nesta habilidade grava.** Só leitura.

---

## Expensify — os dois modos

**Busca só de leitura.** Relatórios de despesas, despesas individuais, comprovantes, faturas, viagens,
totais agrupados por categoria e situações de aprovação.

- **Modo trimestral:** totais de despesas agrupados por categoria, para o lado das deduções.
- **A comprovação é um filtro de primeira classe.** Procure despesas sem comprovante anexado e relate o total e a contagem. É a linha sobre a qual o contador age: uma despesa sem comprovante é uma dedução que pode não se sustentar.
- O Expensify não traz detalhe de prestadores beneficiários adequado a uma lista de 1099. Não monte uma a partir dele.

---

## NetSuite — os dois modos

Resultado via `ns_runReport` para o caminho trimestral; pagamentos de contas de fornecedores por beneficiário via
`ns_runCustomSuiteQL` para o caminho anual. Os mesmos campos do caminho do QuickBooks. Os cadastros de
fornecedor do NetSuite têm o campo de identificador fiscal que serve de sinal do W-9.

---

## MYOB — só modo trimestral

**Só leitura e só do lado do resultado.** O MYOB dá o lucro líquido com detalhamento mensal ou trimestral
e uma comparação com o ano anterior, que é exatamente a entrada de que a estimativa trimestral precisa.

O que ele não consegue fazer:

- **Nenhum detalhe por prestador ou beneficiário.** O MYOB não tem papel na preparação dos 1099. Diga isso e recorra ao PayPal, ao Stripe ou a um CSV para a lista de beneficiários.
- **Nenhum saldo bancário.**
- **Só três exercícios** — o atual e os dois anteriores. Nada mais antigo está disponível.

Resolva uma vez as datas do exercício do negócio antes de puxar o resultado e reutilize-as. Qualquer
referência a "último trimestre" ou "acumulado do exercício" significa o exercício, não o ano-calendário, a menos
que o dono diga o contrário; e se o exercício não for o ano-calendário, diga em que
base está a estimativa, porque o contador precisa disso declarado.

---

## Zoho Books — os dois modos

Sem endpoints de relatório, então os dois modos são montados a partir de listas de documentos e identificados
como tal.

**Modo trimestral.** `list_invoices` de 1 de janeiro até o fim do trimestre com
`response_option=3` (`total` somado) e `list_expenses` no mesmo intervalo,
somado em `total`. Receitas menos despesas é o número líquido da estimativa:
**uma estimativa do que foi faturado e registrado, não um resultado contábil.** Diga isso na saída; o
contador confirma o regime. `get_organization` fornece `country_code`,
`currency_code` e `fiscal_year_start_month` para a verificação de país da Etapa 0
e para as datas do acumulado.

**Modo anual.** `list_contacts` com `contact_type=vendor`, lendo
`track_1099` (a marca de elegibilidade ao 1099 do próprio Zoho) e `tax_id_type` / presença de
identificador fiscal como sinal do W-9. Depois `list_expenses` por `vendor_id` no ano
fiscal, somado em `total` por ano de pagamento.

**O que ele não consegue fazer:** não há objeto de conta a pagar nem lista de pagamentos a fornecedores, então
só as despesas contam para o total de cada beneficiário. Um fornecedor pago por contas no
Zoho Books é invisível aqui: diga isso e peça a exportação **Payments Made** ou
**Vendor Balances**, em Reports, para a lista de beneficiários quando o negócio
usar contas.

---

## Alternativa Desktop / CSV

Se algum conector não estiver disponível, peça ao usuário que:
1. Exporte um resultado do sistema contábil em CSV (QuickBooks: Reports → Profit & Loss → Export; Xero: Reports → Profit and Loss → Export; Zoho Books: Reports → Profit and Loss → Export; e, para o caminho anual, o relatório 1099 do Xero ou um Payable Invoice Summary por contato, ou o relatório Payments Made do Zoho Books por fornecedor)
2. Exporte um histórico de transações do PayPal (Activity → Download → CSV)
3. Exporte um relatório de repasses do Stripe (Dashboard → Payouts → Export)

Ao ler CSVs enviados, procure estas colunas (os nomes variam por exportação):
- Resultado: `Description`, `Amount`, `Type` (Income / Expense)
- PayPal: `Name`, `Type`, `Amount`, `Date`, `Transaction ID`
- Stripe: `Description`, `Amount`, `Created date`, `Status`

Se as colunas não corresponderem, peça ao usuário que indique as colunas de nome do beneficiário e de valor.
