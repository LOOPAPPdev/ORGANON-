# Premissas do cálculo de impostos — os números são do ano fiscal de 2025

Este arquivo documenta a conta e as premissas usadas nos cálculos de imposto estimado trimestral.
Sempre mostre estas premissas na saída para que o contador possa ajustar.

> **Toda alíquota, faixa, base salarial e data de vencimento abaixo é um número de 2025.** A conta
> não envelhece; os números, sim. Antes de usar qualquer número deste arquivo, confira-o
> com o ano fiscal sobre o qual o dono de fato pergunta.
>
> **Se o ano fiscal em questão não for 2025:** não reutilize estes números em silêncio e
> não invente substitutos. Diga isso na saída, com as palavras do dono:
>
> > "A faixa, a base salarial e as datas de vencimento que usei são de 2025, e você pergunta
> > sobre <ano>. Elas mudam todo ano. Ou você me dá os números atuais ou
> > trate tudo abaixo como um esboço e deixe seu contador pôr os números
> > reais."
>
> Se um número do ano atual puder ser obtido de uma fonte oficial (IRS.gov ou um
> revenue procedure publicado pelo IRS), use-o e cite de onde veio e a data em que foi
> obtido. Senão, a alternativa é perguntar ao dono, nunca adivinhar. Uma tabela de faixas
> inventada de memória tem na página exatamente a cara de uma real.

---

## Imposto de trabalho autônomo (SE)

O imposto SE se aplica a empresários individuais, LLCs de um só membro e sócios. **Não** se aplica
a donos de S-corp sobre os salários W-2 (só sobre distribuições, e mesmo isso varia).

**Fórmula:**
```
Base do imposto SE = lucro líquido × 92.35%
                     (a redução de 7.65% corresponde à dedução equivalente à do empregador)
Imposto SE         = base do imposto SE × 15.3%
                     (12.4% de Previdência Social + 2.9% de Medicare)
                     Nota: a Previdência só se aplica até a base salarial (USD 176,100 em 2025)
Metade dedutível   = imposto SE ÷ 2   ← reduz a renda tributável
```

**Exemplo:**
```
Lucro líquido:       USD 80,000
Base do imposto SE:  USD 80,000 × 92.35% = USD 73,880
Imposto SE:          USD 73,880 × 15.3%  = USD 11,304
Metade dedutível:    USD 11,304 ÷ 2      = USD 5,652
```

---

## Estimativa do imposto de renda federal

### Tipos de negócio e como são tributados

| Tipo de negócio | Como a renda é tributada | O imposto SE se aplica? |
|--------------|---------------------|-----------------|
| Empresário individual / LLC de um só membro | Schedule C → 1040 pessoal | Sim |
| Sociedade / LLC de vários membros | Schedule K-1 → 1040 pessoal | Sim (sobre a renda do trabalho) |
| S-corporation | Salários W-2 + distribuições K-1 → 1040 | Só sobre salários |
| C-corporation | Declaração corporativa separada | Não (impostos sobre a folha no lugar) |

Premissa padrão: **empresário individual**, a menos que o usuário especifique outra coisa. Sempre declare isso.

### Faixas do imposto de renda federal (ano fiscal de 2025, declarante solteiro)

| Renda tributável | Alíquota |
|---------------|------|
| USD 0 – USD 11,925 | 10% |
| USD 11,926 – USD 48,475 | 12% |
| USD 48,476 – USD 103,350 | 22% |
| USD 103,351 – USD 197,300 | 24% |
| USD 197,301 – USD 250,525 | 32% |
| USD 250,526 – USD 626,350 | 35% |
| Acima de USD 626,350 | 37% |

**Para uma estimativa aproximada**, aplique uma única alíquota efetiva. Use 22% como padrão para a maioria dos donos de
pequenos negócios, a menos que o usuário dê mais informação. Declare essa premissa de forma explícita.

**Lucro líquido ajustado** (para o cálculo do imposto):
```
Lucro ajustado = lucro líquido − (imposto SE ÷ 2) − dedução QBI (se aplicável)
```
A dedução QBI (até 20% da renda qualificada do negócio) é significativa para muitos pequenos negócios:
observe que ela não está incluída na estimativa base e que o contador deve aplicá-la.

---

## Lucro líquido acumulado e lucro líquido anualizado

São dois números diferentes, e confundi-los é o jeito mais fácil de entregar a um
dono um valor errado. Seja explícito sobre qual deles cada linha usa.

- **Lucro líquido acumulado** — o que a contabilidade de fato mostra de 1 de janeiro até o fim
  do último trimestre concluído. Um fato.
- **Lucro líquido anualizado** — o acumulado projetado para o ano inteiro. Uma
  estimativa, e nunca mais do que uma estimativa.

```
annualized_net = YTD_net ÷ months_elapsed × 12
```

**A conta do imposto roda sobre o número anualizado**, porque o imposto SE, a faixa e a
base salarial se aplicam todos a um ano inteiro de renda. Rode o imposto SE e o imposto de renda federal sobre
o lucro anualizado e depois divida a obrigação anual resultante pelos trimestres.

**Mostre os dois números, sempre identificados**, para que o dono veja a projeção pelo que
ela é:

```
Lucro líquido acumulado (1 de jan – 30 de jun):   USD 64,000   real, da contabilidade
Lucro líquido anualizado:                        USD 128,000   projetado, acumulado ÷ 6 meses × 12
```

Projetar em linha reta supõe que o resto do ano se parece com a parte já
realizada. Para um negócio sazonal, isso está simplesmente errado. **Pergunte uma vez** se o ano
corre de forma uniforme e, se não, use a noção do próprio dono sobre o ano inteiro e identifique
como "estimativa do dono, não projetada a partir do acumulado."

---

## Datas de vencimento trimestrais (ano fiscal de 2025)

| Trimestre | Período coberto | Vencimento |
|---------|---------------|-------------|
| Q1 | 1 de jan – 31 de mar | 15 de abril de 2025 |
| Q2 | 1 de abr – 31 de maio | 16 de junho de 2025 |
| Q3 | 1 de jun – 31 de ago | 15 de setembro de 2025 |
| Q4 | 1 de set – 31 de dez | 15 de janeiro de 2026 |

As datas mudam um ou dois dias por ano em volta de fins de semana e feriados. Confirme as
datas do ano atual em vez de levar estas adiante.

---

## Quando um trimestre já foi perdido

A data de hoje pode estar depois de um vencimento sem nada pago. Não dilua em silêncio um
trimestre perdido nos restantes: diga em voz alta, porque um pagamento
atrasado acumula juros e multa desde o próprio vencimento, não desde o seguinte.

Trate em três partes:

1. **Cite o que foi perdido.** "O Q2 venceu em 16 de junho e não vejo pagamento
   para ele." Valor e data, não um aviso vago.
2. **Mostre a regularização separada do número daqui em diante.** Uma linha para o que
   está atrasado, uma linha para o próximo pagamento programado. Duas decisões, dois números.
3. **Mande a questão da multa ao contador.** A multa por pagamento insuficiente e os juros
   são calculados por trimestre no Form 2210 e dependem de números do ano anterior que esta habilidade
   não tem. Sinalize que se aplica; nunca estime o valor.

A divisão pelos trimestres restantes cobre só trimestres que ainda vêm. Se não restar nenhum,
diga que o saldo vence com a declaração e observe o prazo de entrega.

---

## Regra de proteção (safe harbor)

Para evitar multas por pagamento insuficiente, o total de pagamentos estimados deve ser pelo menos o menor entre:
- **100%** do imposto devido no ano anterior (ou **110%** se o AGI do ano anterior passou de USD 150,000)
- **90%** do imposto devido no ano atual

Sempre observe isso na saída. O contador do usuário deve confirmar os números do ano anterior.

---

## O que a estimativa NÃO inclui

Sempre liste estas exclusões em toda saída:
- Impostos de renda estaduais e locais
- Dedução QBI (Section 199A — pode reduzir o imposto federal em até 20%)
- Dedução de escritório em casa
- Deduções de veículo
- Depreciação / Section 179
- Contribuições de aposentadoria (SEP-IRA, Solo 401k) — podem reduzir bastante a base do imposto SE
- Dedução de seguro-saúde para trabalhador autônomo
- Prejuízo operacional líquido trazido de anos anteriores

Elas podem reduzir de forma relevante o número final. Sinalize-as para que o contador as aplique.
