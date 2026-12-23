---
name: organizar-documentos-fiscais
description: >
  Prepara materiais da época de impostos para o contador do dono, não consultoria
  tributária. Imposto federal dos EUA; um negócio de fora dos EUA recebe o pacote da
  contabilidade fechada. Dois modos: (1) imposto trimestral estimado a partir do lucro
  líquido acumulado no ano no sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho
  Books); (2) preparação anual do 1099, que varre o sistema contábil, o PayPal e o Stripe
  em busca de prestadores que receberam mais de USD 600 e monta uma lista de 1099-NEC com
  alertas de W-9 faltante. Todo pedido de imposto passa primeiro por /preparar-impostos,
  que confirma que a contabilidade está fechada e conciliada antes de rodar esta
  habilidade. Use esta habilidade diretamente só quando o dono disser que a contabilidade
  do período já está fechada: "a contabilidade está fechada, agora faça os 1099", "calcule
  a estimativa trimestral com os números fechados" ou "só a lista de W-9 dos prestadores".
---

# Organizador da época de impostos

> **Enquadramento:** esta habilidade produz material de preparação para um contador, não aconselhamento tributário. Diga isso logo no início
> e declare toda premissa de forma explícita para que o contador possa ajustar.

## Início rápido

Determine de que modo o usuário precisa, puxe os dados relevantes, calcule ou compile
e entregue um documento estruturado com que o contador possa trabalhar diretamente.

```
Usuário: "quanto devo de impostos estimados neste trimestre?"
→ Puxe do QuickBooks o resultado acumulado do ano
→ Calcule o imposto de renda federal estimado + o imposto de trabalho autônomo (SE)
→ Subtraia os pagamentos já feitos neste ano
→ Mostre o valor devido do trimestre com a data de vencimento e as premissas declaradas
→ Saída: "Pagamento estimado do Q2 com vencimento em 16 de junho: USD X — veja o detalhamento abaixo"

Usuário: "preciso enviar os 1099"
→ Puxe todos os pagamentos a prestadores/fornecedores do QuickBooks + PayPal + Stripe
→ Identifique os prestadores pagos ≥ USD 600 no ano
→ Sinalize registros sem W-9 / EIN
→ Saída: lista de candidatos ao 1099-NEC + lista de ação de W-9 ausentes
```

## Etapa 0 — Verificar o país primeiro

Os dois caminhos abaixo são de **imposto federal dos EUA**: imposto de trabalho autônomo, a tabela de faixas federais, 1099-NEC e W-9. Antes de escolher um modo, leia `País` no bloco `## Contexto do negócio` (regra: `../../compartilhado/moeda-e-pais.md`). Se estiver ausente, pergunte.

- **EUA** → siga para Determinar o modo.
- **Qualquer outro** → diga isso em uma linha e pare a conta dos EUA: *"Os caminhos de estimativa trimestral e de 1099 daqui são feitos para o imposto federal dos EUA. Sua contabilidade é do Reino Unido, então vou preparar o pacote de fechamento para o seu contador em vez de uma estimativa dos EUA."* Depois ofereça `/fechar-o-mes` para os períodos no escopo. Não rode um cálculo dos EUA em um negócio de outro país e não o rebatize como estimativa genérica.

Todo valor da saída fica no código da moeda do negócio; a linha de USD 600 é lei dos EUA e é citada como tal.

## Determinar o modo

Leia a mensagem e o contexto do usuário para decidir que caminho se aplica:

- **Estimativa trimestral** — palavras-chave: pagamento estimado, impostos trimestrais, quanto separar, regra de proteção, Q1/Q2/Q3/Q4 (em inglês: estimated payment, quarterly taxes, how much to set aside, safe harbor)
- **Preparação anual dos 1099** — palavras-chave: 1099, 1099-NEC, fim de ano, prestadores, W-9, enviar os 1099, declarar os 1099 (em inglês: year-end, contractors, send 1099s, file 1099s)
- **Combinado** — alguns usuários pedem um "resumo do fim de ano" e precisam dos dois. Rode a estimativa trimestral por último; rode a preparação dos 1099 primeiro, já que ela gera a maior parte dos itens de ação.

Se a intenção for ambígua, pergunte: "Você quer ver o pagamento de imposto estimado deste trimestre, está preparando os 1099 dos seus prestadores ou os dois?"

---

## Caminho 1: Imposto estimado trimestral

### 1. Puxar os números acumulados do ano

Use o sistema contábil conectado (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books; equivalentes, conforme `../../compartilhado/neutralidade-de-conectores.md`) para puxar um relatório de resultado de 1 de janeiro do ano atual até o último dia do trimestre concluído mais recente. Registre:
- **Receita bruta** (total de receitas)
- **Total de despesas** (despesas operacionais, CMV etc.)
- **Lucro líquido ordinário** = receita − despesas

Se não houver sistema contábil conectado, peça ao usuário que envie um resultado em CSV ou cole os números principais. Para nomes de campos e forma de consulta por sistema, veja [referencias/consultas-aos-conectores.md](referencias/consultas-aos-conectores.md).

### 2. Perguntar sobre pagamentos estimados anteriores

Antes de calcular, pergunte: "Quanto você já pagou de impostos estimados neste ano até agora?" Se o usuário não souber, observe que você vai calcular a obrigação total; ele pode subtrair os pagamentos sozinho ou conferir com o contador.

### 3. Calcular a obrigação estimada

Veja em [referencias/premissas-de-calculo.md](referencias/premissas-de-calculo.md) a conta completa e a tabela de premissas que você precisa incluir na saída.

**Primeiro, projete para o ano.** A conta roda sobre o lucro líquido projetado do ano inteiro, não sobre o acumulado:
`lucro líquido anualizado = lucro líquido acumulado ÷ meses decorridos × 12`. Mostre os dois, identificados. Negócio
sazonal: pergunte em vez de projetar em linha reta.

Versão curta, com os seis passos rodando sobre o lucro líquido **anualizado**:
1. **Imposto SE** = lucro líquido anualizado × 0.9235 × 0.153 (depois divida por dois: a metade dedutível abate a renda)
2. **Lucro ajustado** = lucro líquido anualizado − (imposto SE / 2)
3. **Imposto de renda federal** = aplique a alíquota da faixa adequada ao tipo de negócio e à renda anual estimada do usuário (padrão de 22%, a menos que ele diga a faixa; declare essa premissa de forma explícita)
4. **Obrigação anual total** = imposto de renda federal + imposto SE
5. **Pagamento trimestral** = (obrigação anual total − pagamentos feitos) ÷ trimestres que ainda restam
6. **Conferência da regra de proteção (safe harbor)** — observe se o usuário deve conferir com o imposto do ano anterior (100% do ano anterior, ou 110% se o AGI > USD 150k)

**Se uma data de vencimento já passou sem pagamento**, cite-a e mostre a regularização em linha
própria, separada do próximo pagamento. Multa e juros vão ao contador: sinalize
que se aplicam, nunca os estime. Sem trimestres restantes, o valor vence com a declaração.

### 4. Declarar as premissas e entregar a saída

A estrutura completa do documento, seção por seção, está em
[referencias/formatos-de-saida.md](referencias/formatos-de-saida.md).

Duas coisas não são negociáveis: o **ano fiscal aparece no cabeçalho** e a
**seção Premissas lista toda premissa**: alíquota da faixa, estrutura do negócio, impostos
estaduais excluídos, metade dedutível do SE e as deduções não aplicadas. O contador ajusta
a partir dessas alavancas, então deixar uma de fora custa a ele refazer tudo.

---

## Caminho 2: Preparação anual dos 1099

### 1. Puxar os pagamentos a prestadores de todas as fontes

Consulte em cada fonte conectada **todos os pagamentos feitos a pessoas ou negócios por serviços** no ano fiscal. Não inclua pagamentos por mercadorias, reembolsos ou transferências internas.

**O sistema contábil: tente primeiro o conector ao vivo, recorra a uma exportação em CSV.** O QuickBooks
pode devolver só totais por categoria, sem detalhe por beneficiário; nesse caso você precisa que o
usuário exporte uma lista de transações por fornecedor (Transaction List by Vendor). O Xero fornece contas e pagamentos por contato
e um resumo de relatório 1099 para organizações dos EUA. A lógica de detecção, as palavras exatas
do pedido e a correspondência de colunas por sistema estão em
[referencias/consultas-aos-conectores.md](referencias/consultas-aos-conectores.md).

**PayPal:** puxe todos os pagamentos enviados como "Goods & Services". Nota: o PayPal emite o próprio 1099-K a prestadores acima do limite; sinalize esses em separado na saída para que o contador determine se um 1099-NEC também é necessário.

**Stripe:** puxe todas as transferências/repasses feitos a terceiros. Vale a mesma ressalva do 1099-K do PayPal.

**Square:** não guarda pelo conector pagamentos a terceiros (os repasses vão para o banco do próprio dono; o pagamento de prestadores fica no Square Payroll, que ele não alcança). Cite-o como fonte sem nada a contribuir em vez de deixá-lo de fora em silêncio; a nota do 1099-K vale para os recebimentos do próprio negócio. Detalhes em [referencias/consultas-aos-conectores.md](referencias/consultas-aos-conectores.md).

**Desktop/CSV:** se o usuário enviar um CSV diretamente (sem passar pela exportação do QuickBooks), faça a correspondência das colunas: nome do beneficiário, valor, data, forma de pagamento, situação de EIN/SSN.

### 2. Agregar por beneficiário

Combine as fontes e some os pagamentos por pessoa ou entidade. Elimine duplicatas por nome (atenção a "John Smith" e "John A. Smith": sinalize prováveis duplicatas para revisão humana em vez de unir automaticamente).

### 3. Aplicar o limite de USD 600

- **Sinalizar para 1099-NEC:** todo beneficiário pago ≥ USD 600 por serviços (prestadores, autônomos, consultores)
- **Sinalizar para 1099-MISC:** todo beneficiário pago ≥ USD 600 por aluguel, honorários de advogado, prêmios
- **Alerta de quase no limite:** sinalize beneficiários pagos USD 400–USD 599: perto do limite, o contador pode querer verificar

Corporações (Inc., Corp., LLC tributada como C corp ou S corp) em geral não precisam de um 1099-NEC; observe isso, mas sinalize para confirmação do contador.

### 4. Verificar a situação do W-9

Para cada beneficiário sinalizado, observe se há um W-9 / EIN registrado no sistema contábil. Marque como:
- ✅ W-9 registrado (EIN/SSN no cadastro do fornecedor ou contato do sistema contábil)
- ⚠️ Ausente — W-9 não registrado; precisa ser coletado antes da declaração
- ❓ Desconhecido — não dá para determinar com os dados disponíveis

### 5. Entregar o pacote de preparação dos 1099

A estrutura completa, seção por seção, está em
[referencias/formatos-de-saida.md](referencias/formatos-de-saida.md).

As partes de maior peso: a **lista de ação de W-9 ausentes**, porque eles bloqueiam
a declaração e o prazo é 31 de janeiro, e a **nota sobre processadores de pagamento**, porque um
prestador pago só por PayPal ou Stripe pode já estar recebendo um 1099-K e o
contador precisa decidir se um 1099-NEC também é necessário.

---

## Limites de segurança

- **Cite o ano fiscal em toda saída.** As faixas, a base salarial e as datas de vencimento de
  [referencias/premissas-de-calculo.md](referencias/premissas-de-calculo.md) são
  **números de 2025**. Ao preparar outro ano: diga isso bem alto antes de mostrar qualquer número,
  depois cite números atuais do IRS.gov ou pergunte ao dono. **Nunca invente uma faixa,
  uma base salarial ou uma data de vencimento.**
- **Não é aconselhamento tributário.** Abra todo entregável com isto: "Preparado para revisão do seu contador — não é aconselhamento tributário." Inclua no cabeçalho do documento, não só na conversa.
- **Declare toda premissa.** Se supôs uma faixa de 22%, diga. Se excluiu impostos estaduais, diga. O contador vai ajustar; dê a ele as alavancas.
- **Não una beneficiários automaticamente.** Sinalize prováveis duplicatas para revisão humana.
- **Não declare nada.** A saída é material de preparação. Declarar está fora do escopo.
- **A isenção de corporações é uma questão de julgamento.** Observe; não exclua automaticamente.
- **Nunca reproduza o SSN de um prestador nem um número completo de conta ou cartão** no pacote, na conversa ou em uma página apresentada. O EIN de um negócio em um 1099 é a única exceção planejada (`../../compartilhado/dados-pessoais.md`).

## Mais fontes

- **Gusto** — a folha que de fato rodou: salários, retenções e pagamentos a prestadores. Aprofunda os dois modos: as estimativas trimestrais param de adivinhar os números da folha, e a preparação dos 1099 pode conciliar os pagamentos a prestadores com o que o Gusto já declarou. Quando o Gusto mostrar que um 1099 já foi emitido para um beneficiário, sinalize em vez de preparar em dobro.
- **Xero** — resultado para o caminho trimestral; contas e pagamentos por contato para a lista de beneficiários; e, para uma organização dos EUA, um resumo de relatório 1099 que é a saída esperada do Caminho 2 em uma leitura. Consultas em `referencias/consultas-aos-conectores.md`.
- **Ramp, Expensify** — gastos de cartão e detalhe de despesas para o lado das deduções da estimativa trimestral, e detalhe de pagamentos a fornecedores que ajuda a confirmar que a lista de 1099 está completa. O filtro de comprovantes do Expensify acha as despesas que não vão resistir a uma comprovação, que é o alerta que um contador mais quer antes de declarar.
- **MYOB** — só resultado, para quem usa MYOB. Só leitura, três exercícios de histórico, **e nenhum detalhe por prestador ou fornecedor beneficiário**; então alimenta a estimativa trimestral e não participa da preparação dos 1099.

A mesma conta de impostos, o mesmo pacote para o contador. Mais fontes, menos premissas a declarar.

## Saída

**Entregue a estimativa ou o pacote de 1099 conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o resumo como página HTML no estilo da casa: a estimativa ou a contagem de 1099 como bloco de número principal, a tabela de premissas, os W-9 ausentes em linhas com uma etiqueta cada e o prazo no topo. Abra com a linha de que não é aconselhamento tributário. Os documentos do contador em si mantêm a estrutura de `referencias/formatos-de-saida.md`.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; esta saída é uma página de situação sobre documentos destinados ao contador.

## Depois do pacote

A estimativa ou o pacote de 1099 está nas mãos do contador, com as premissas declaradas. O próximo passo natural é "feche o mês": `/fechar-o-mes` mantém a próxima estimativa rodando sobre números conciliados em vez do registro bruto. Também por perto: "previsão de caixa" (`prever-fluxo-de-caixa`), para confirmar que o pagamento cabe na data de vencimento, e "quem me deve dinheiro?" (`cobrar-faturas`), se os recebimentos precisarem cobri-lo. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Arquivos de referência

- [referencias/premissas-de-calculo.md](referencias/premissas-de-calculo.md) — a conta completa de impostos, a tabela de faixas de 2025, o passo a passo do imposto SE, acumulado e anualizado, trimestres perdidos
- [referencias/formatos-de-saida.md](referencias/formatos-de-saida.md) — estrutura do documento do resumo trimestral e do pacote de 1099
- [referencias/consultas-aos-conectores.md](referencias/consultas-aos-conectores.md) — como puxar dados de cada sistema contábil (MYOB, NetSuite, QuickBooks, Xero, Zoho Books), do PayPal, do Square e do Stripe, inclusive a alternativa por fornecedor
- [referencias/armadilhas.md](referencias/armadilhas.md) — padrões Certo / Errado para modos de falha comuns
- [referencias/exemplos/estimativa-trimestral.md](referencias/exemplos/estimativa-trimestral.md) — exemplo resolvido de estimativa trimestral
- [referencias/exemplos/formulario-1099-anual.md](referencias/exemplos/formulario-1099-anual.md) — exemplo resolvido de preparação anual dos 1099

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
