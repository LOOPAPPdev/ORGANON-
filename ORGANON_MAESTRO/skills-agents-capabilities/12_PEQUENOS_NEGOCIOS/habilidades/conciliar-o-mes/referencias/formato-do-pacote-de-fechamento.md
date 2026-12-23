# Referência do formato do pacote de fechamento

O pacote de fechamento são dois arquivos: uma pasta de trabalho xlsx e um resumo em PDF de uma página.

## Nomes dos arquivos

```
close-packet-2024-03.xlsx
close-packet-2024-03-summary.pdf
```

Use ano-mês no padrão ISO 8601 (`YYYY-MM`) no nome do arquivo. O local padrão para salvar é a
área de trabalho; use o caminho preferido do usuário, se indicado.

---

## Pasta de trabalho xlsx — três abas

### Aba 1: Resultado

Uma cópia formatada do resultado do sistema contábil no mês-alvo. Layout de duas colunas:
**Categoria** e **Valor**.

Linhas obrigatórias (na ordem):
1. Subtotal de receita
2. Subtotal de CMV
3. **Lucro bruto** (negrito)
4. **% de margem bruta** (negrito, formatada como %)
5. Despesas operacionais por categoria (cada uma na própria linha)
6. Total de despesas operacionais
7. **Lucro líquido** (negrito)

Inclua uma coluna de comparação com o mês anterior se houver dados dele. Formate os valores como
moeda com o código ISO do negócio, nunca um símbolo solto: `"AUD "#,##0.00`,
`"GBP "#,##0.00`, `"USD "#,##0.00` (`../../../compartilhado/moeda-e-pais.md`).
Valores negativos em vermelho.

### Aba 2: Conciliação

Comparação lado a lado dos depósitos do sistema contábil com os repasses dos processadores.

Colunas:
| Coluna | Origem |
|---|---|
| Data (sistema contábil) | Data do depósito no sistema contábil |
| Valor (sistema contábil) | Valor do depósito no sistema contábil |
| Processador | PayPal / Shopify / Square / Stripe |
| Data (processador) | Data de chegada no processador |
| Valor (processador) | Repasse líquido do processador |
| Diferença | Valor do sistema contábil menos o valor do processador |
| Situação | RECONCILED / MISSING_IN_LEDGER / UNMATCHED_DEPOSIT / DATE_MISMATCH / UNRECONCILED_IN_LEDGER |

`UNRECONCILED_IN_LEDGER` é o caso do extrato bancário integrado: o repasse é uma linha do sistema contábil que
ainda não foi associada a um documento (o formato usual no Xero).

Use cores na coluna Situação:
- RECONCILED → preenchimento verde
- DATE_MISMATCH ou UNRECONCILED_IN_LEDGER → preenchimento amarelo
- MISSING_IN_LEDGER ou UNMATCHED_DEPOSIT → preenchimento vermelho

### Aba 3: Itens de ação

Todo alerta em aberto da lista. Colunas:
| Coluna | Observações |
|---|---|
| Categoria | Precisa de atenção (sem categoria ou não conciliado) / Comprovante ausente / Duplicata / Alerta de conciliação |
| Data | Data da transação |
| Valor | Valor, na moeda do negócio |
| Fornecedor / Cliente | Nome |
| Descrição | O que está errado e o que fazer |

Se não houver itens em aberto, mostre uma única linha: "Nenhum item de ação em aberto — a contabilidade está limpa."

### Aba 4: Folha (só quando há um conector de folha conectado)

Os totais da Etapa 5a ao lado do que o sistema contábil registrou. Uma linha por execução da folha
mais uma linha de prestadores e uma de total. Colunas:

| Coluna | Origem |
|---|---|
| Execução | Data do pagamento, ou "Prestadores" na linha de pagamentos a prestadores |
| Pagamento bruto | `totals.gross_pay` do conector de folha |
| Impostos do empregador | `totals.employer_taxes` |
| Impostos do funcionário | `totals.employee_taxes` |
| Pagamento líquido | `totals.net_pay`; a linha de prestadores usa `total.wages` |
| Despesa de folha no sistema contábil | As linhas de despesa de folha do mês no sistema contábil, associadas por data |
| Diferença | Sistema contábil menos (pagamento líquido + impostos do empregador), sinalizada acima de 0.50 |

Só totais. Nenhum nome de funcionário ou valor por pessoa nesta aba: a
contagem de execuções e os totais do mês são o que um contador precisa. Nota de rodapé quando o Gusto
forneceu a linha de prestadores: "Os pagamentos a prestadores cobrem só prestadores dos EUA."

---

## Resumo em PDF — uma página

Layout (de cima para baixo):

```
[Nome do negócio]                  Pacote de fechamento — [Mês Ano]
────────────────────────────────────────────────────────────

NÚMEROS PRINCIPAIS
Receita          AUD XX,XXX
Margem bruta     XX%
Lucro líquido    AUD XX,XXX
Folha            AUD XX,XXX (X execuções)     [só quando há um conector de folha conectado]

RESUMO DO RESULTADO
[narrativa de 150–250 palavras em linguagem simples, da Etapa 7]

ITENS DE AÇÃO
X itens precisam de atenção · X comprovantes ausentes · X alertas em aberto
[ou "A contabilidade está limpa — nenhum item em aberto." se tudo estiver certo]

────────────────────────────────────────────────────────────
Preparado em [Data] · Feito com Claude
```

Use uma fonte limpa sem serifa (Helvetica ou equivalente). Nenhum logotipo exigido. Mantenha
margens ≥ 0.75 pol. em todos os lados para imprimir bem. O código da moeda nos números
principais é o do próprio negócio (`AUD` acima é um exemplo).

**Como gerar o PDF:** use a biblioteca Python `xlsxwriter` ou `reportlab` se estiver rodando
um script, ou instrua Claude a montar o conteúdo e exportá-lo pela
função de imprimir em PDF do conector Desktop. O usuário também pode imprimir o PDF a partir da
aba Resultado do xlsx se não houver um script disponível.
