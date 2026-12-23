# Sincronização contábil

Lançar a folha no sistema contábil depois que ela roda: pelo conector, quando ele tem
um caminho para gravar lançamentos; caso contrário, como um lançamento equilibrado entregue ao dono ou ao contador para
digitar. Que sistemas contábeis aceitam o lançamento pelo conector é uma capacidade que
muda a cada versão; verifique antes de prometer e nunca cite um sistema como o
destino esperado do lançamento.

---

## Momento

**Sincronize depois que a folha for enviada, nunca antes.** A folha proposta e a folha que de fato aconteceu diferem toda vez que o dono editou uma linha no último passo, e lançar a proposta cria um registro contábil que não vai conciliar com o banco.

Puxe os números finais do provedor de folha quando possível. Quando o dono rodou a folha à mão, peça que confirme os valores finais de bruto e impostos antes de lançar.

---

## O lançamento

Um lançamento padrão de folha tem estes componentes:

| Conta | Lado | Fonte |
|---|---|---|
| Despesa de salários (ou custo do trabalho) | Débito | Salários brutos por pessoa, alocados |
| Despesa de impostos do empregador sobre a folha | Débito | Só a parte do empregador |
| Obrigações da folha — impostos retidos | Crédito | Retenção do funcionário |
| Obrigações da folha — impostos do empregador | Crédito | Parte do empregador |
| Caixa | Crédito | Pagamento líquido de fato desembolsado |

O lançamento precisa fechar. Se não fechar, algo nos números de origem está errado: diga isso e pare em vez de jogar a diferença em uma conta transitória. Um fechamento forçado esconde o erro para sempre.

---

## Custo por trabalho

Quando o negócio controla mão de obra por trabalho, aloque a despesa de salários pelas horas por trabalho já registradas nas folhas de horas.

- Aloque pelo **custo com todos os encargos** quando o dono tiver dado uma taxa de encargos. Senão, aloque os salários sem encargos e identifique isso.
- **Não invente uma taxa de encargos.** Um acréscimo inventado de 22% deixa toda margem de trabalho errada na mesma direção invisível.
- Horas sem trabalho atribuído vão para mão de obra não alocada, de forma visível, para que o dono veja quanto está escapando para lá. Um grande volume não alocado já merece ser relatado por si só.

---

## Conferência da conciliação

Depois de lançar, verifique:

1. O total de débitos é igual ao total de créditos
2. O pagamento líquido do lançamento bate com o débito bancário real do provedor de folha
3. As horas alocadas a trabalhos somam o total de horas pagas, menos o que ficou sem alocação
4. O período em que o lançamento cai bate com a data de pagamento, não com o fim do período

O ponto 4 pega o caso que atravessa o fim do mês. Um período que termina em 31 de março com pagamento em 4 de abril é lançado no caixa de abril e, se o dono provisiona, nos salários de março. Pergunte que tratamento ele usa em vez de escolher um.

---

## Provisões

Se o dono provisiona salários no fim do mês, a parte do período trabalhada no mês anterior recebe um lançamento de provisão e um estorno. Pergunte uma vez se ele provisiona e lembre a resposta. A maioria dos pequenos negócios não provisiona, e acrescentar provisões a uma contabilidade que nunca as teve torna o ano mais difícil de fechar, não mais fácil.

---

## O que confirmar de volta

Depois de lançar, relate com clareza:

> Lançado no QuickBooks, 20 de março: USD 9,840 de salários, USD 812 de impostos do empregador, USD 10,652 de caixa.
> USD 7,210 alocados em quatro trabalhos, USD 2,630 sem alocação.
> O lançamento fecha e bate com o débito do Gusto.

Se qualquer um desses três não se alinhar, isso é dito em voz alta, não disfarçado.
