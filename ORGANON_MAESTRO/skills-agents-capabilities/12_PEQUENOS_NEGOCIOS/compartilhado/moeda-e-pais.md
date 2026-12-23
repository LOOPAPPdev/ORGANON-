# Moeda, país e ano fiscal — regra de todo o plugin

Alcance: **toda habilidade que emite um valor, uma data em texto ou um período
("este trimestre", "no ano até agora").** O plugin é global. Nada do que ele emite
supõe dólares americanos, um negócio com ano-calendário ou a lei tributária dos EUA, a menos que o
contexto do negócio diga que o negócio fica nos EUA.

---

## De onde vêm os valores

Três campos do bloco `## Business context`, registrados por `configurar-pequeno-negocio`
(formato em `habilidades/configurar-pequeno-negocio/referencias/lista-de-configuracao.md`):

```
- **Country:** <código ISO 3166 de duas letras, ex.: GB, AU, NZ, US, CA>
- **Currency:** <código ISO 4217 em que o negócio fatura, ex.: GBP, AUD, USD>
- **Financial year end:** <dia e mês, ex.: 30 de junho, 31 de março, 31 de dezembro>
```

**Leia-os no sistema contábil antes de perguntar.** Quando um conector contábil está
ativo, o registro da organização traz os três: QuickBooks `company_info`,
Xero `get_organisation_info` e `get_organisation_financial_year`, MYOB
`myob_get_financial_year_dates`, NetSuite `ns_getSubsidiaries` (o
registro da subsidiária traz país e moeda-base; o fim do ano fiscal
vem da configuração de períodos contábeis, então pergunte se o conector não
o expõe), Zoho Books `get_organization` (`country_code`, `currency_code`
e `fiscal_year_start_month` como índice de mês que começa em zero — `0` é janeiro,
então o fim do ano é o último dia do mês anterior a esse índice). Os nomes dos campos
variam por conector; puxe o que o conector expõe e pergunte só o que
ele não expõe.

**Se estiverem ausentes quando uma habilidade rodar,** pergunte uma vez, em uma só pergunta: *"Em qual
país fica o negócio e em que moeda você fatura?"* Guarde a
resposta no bloco para nunca perguntar de novo. Não trave a entrega
por isso: rode com a resposta nesta sessão se o dono estiver no meio de uma tarefa e
preferir salvar depois.

**Nunca adivinhe o país pelo fornecedor.** Uma organização no Xero não é automaticamente
australiana; uma empresa no QuickBooks não é automaticamente americana. Leia o
registro ou pergunte.

---

## Valores

- **Prefixo com código ISO, sempre.** `GBP 1,240`, `AUD 18,400`, `USD 0.50`. Nunca um
  `$`, `£` ou `€` sozinho em nada que uma habilidade emita: um símbolo sozinho é ambíguo
  entre quatro moedas do tipo dólar e aparece errado em uma coluna monoespaçada.
- **A moeda é a que está salva.** Todo valor que uma habilidade emite está na
  `Currency` do negócio. Um processador que liquida em outra moeda (um
  repasse do Stripe em EUR para um negócio em GBP) é mostrado na própria moeda, com
  a moeda de liquidação citada, nunca convertido em silêncio.
- **Formatos numéricos de planilha usam o código, não um símbolo.** `"GBP "#,##0.00`
  no lugar de `$#,##0.00`. Valores negativos em vermelho continuam valendo.
- **Abreviações mantêm o código.** `GBP 43k`, `AUD 1.2m`.

---

## Limites

As habilidades trazem limites de arredondamento e de atenção ("aponte uma diferença acima de
0.50", "despesas acima de 25 sem comprovante", "fornecedores que receberam 600 ou mais").

- **Escreva limites como números na moeda salva,** não como valores em USD.
  `0.50`, `25` e `200` são os cortes de arredondamento e de atenção do plugin na
  moeda em que o negócio fatura. São linhas de julgamento, não legais,
  e não precisam de conversão.
- **Um limite legal cita a sua lei.** A linha de 600 do 1099-NEC é lei federal dos
  EUA. A habilidade que a usa diz isso e a aplica só quando `Country` é US.
  Não existe um "limite de prestador" genérico; o número pertence a um regime.

---

## Fluxos limitados a um país

Algumas habilidades foram feitas para as regras de um só país hoje. Elas não fingem o
contrário:

- **Verifique `Country` antes de rodar o caminho específico de um país.** Se não for
  o país para o qual o caminho foi feito, diga isso em uma linha, diga o que a habilidade
  ainda pode fazer e pare o cálculo específico. Exemplo: *"Os caminhos de
  estimativa trimestral e de 1099 foram feitos para o imposto federal dos EUA. Sua contabilidade fica no
  Reino Unido, então entrego ao seu contador o pacote da contabilidade fechada em vez de uma
  estimativa dos EUA."*
- **Nunca rode um cálculo dos EUA para um negócio de fora dos EUA e o chame de
  estimativa.** Um valor de imposto errado com um rótulo seguro é a falha que esta
  regra existe para evitar.
- **Fluxos com esse limite hoje:** `organizar-documentos-fiscais` e `/preparar-impostos`
  (estimativas federais dos EUA e 1099), as fontes de oportunidades de `escrever-propostas-para-editais`
  (portais federais e estaduais dos EUA), a lista de
  documentos de integração de `selecionar-candidatos` (formulários dos EUA), a carta-proposta de `criar-vaga` (termos de
  emprego dos EUA, que já traz um aviso de jurisdição).

---

## Períodos e datas

- **"Este trimestre", "no ano até agora", "FYTD", "último ano fiscal" se calculam
  pelo `Financial year end`,** não pelo ano-calendário, a menos que o dono
  diga ano-calendário. Calcule as datas do ano fiscal uma vez por execução e reutilize-as.
  Um negócio com ano encerrado em 30 de junho que pede o "Q1" quer dizer julho a setembro.
- **Datas em texto seguem a convenção do país do dono** ("14 de março" na
  maior parte do mundo, "March 14" nos EUA). Datas em nomes de arquivo ficam em ISO
  `YYYY-MM-DD` em todo lugar.
- **Prazos pertencem a um regime.** "Vence em 15 de setembro" é uma data de imposto federal
  estimado dos EUA. Aparece só no caminho dos EUA.

---

## Exemplos resolvidos nos arquivos de referência

Os arquivos de referência do plugin trazem centenas de valores ilustrativos escritos
como `USD 1,240`. São exemplos de forma e tom, não resultados. Eles podem
ficar em USD. A regra acima governa o que uma habilidade emite para um negócio real,
não o que um arquivo de referência mostra como ilustração. Exemplos novos podem usar qualquer
moeda; uma mistura pelo plugin é aceitável e levemente preferível.
