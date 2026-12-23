# Regras de anomalia

Toda verificação, quando dispara e as palavras a usar. Todas levantam um alerta para o dono. **Nenhuma corrige nada.**

---

## Por que os alertas nunca se corrigem sozinhos

Uma saída esquecida tem exatamente uma resposta certa, e ela está com o funcionário e o dono. Um sistema que preenche 5:00 PM porque é o horário de costume produz um pagamento que parece completamente normal e está errado. Ninguém percebe, porque o relatório mostra um dia limpo de 8 horas.

Sinalizar custa dez segundos ao dono. Adivinhar custa a alguém o pagamento correto e custa ao dono a confiança da equipe no sistema inteiro.

---

## As verificações

### Marcações ausentes ou quebradas

- **Entrada sem saída.** Horas desconhecidas nesse turno. Dispara sempre.
- **Saída sem entrada.** Mesmo tratamento.
- **Turno de duração zero.** Entrada e saída com poucos minutos de diferença. Em geral um toque duplo; ainda assim, pergunta-se.
- **Turnos sobrepostos de uma pessoa.** Dois registros cobrindo o mesmo horário. Nunca unidos.

> Marcus, quinta-feira, 12 de mar: entrou às 6:40 AM, nunca marcou a saída. Horas desconhecidas. Quanto ele trabalhou?

### Anomalias de horas

- **Hora extra acima do padrão da própria pessoa** — dispara acima de 125% da média de hora extra dos últimos 4 períodos dela, ou com qualquer hora extra de quem normalmente não faz nenhuma.
- **Total de horas acima da escala** em mais de 10%, quando existe uma escala.
- **Zero horas para alguém que normalmente trabalha.** Muitas vezes uma folha de horas ausente, às vezes um desligamento silencioso.
- **Mais de 16 horas em um dia.** Quase sempre um erro de marcação, de vez em quando real.
- **Qualquer turno único acima de 12 horas — dispara na primeira folha, sem nada registrado.**
  Todas as outras verificações de horas precisam de uma linha de base, de uma escala ou de uma política declarada
  para comparar, então em uma primeira folha todas ficam caladas e um turno de 19 horas passa direto
  para um pagamento. Esta não precisa de nada disso. Doze horas são longas o bastante
  para merecer uma frase mesmo quando se provam reais, e é a regra que
  pega a saída esquecida que nenhuma outra regra consegue ver ainda.

  > Marcus mostra um turno de 19 horas na terça-feira, das 5:10 AM às 12:20 AM. Esta é a sua primeira
  > folha, então não tenho com o que comparar: um dia longo de verdade ou uma marcação que ele
  > esqueceu de fechar?
- **Sete dias seguidos trabalhados** — importa pelo cansaço e, em alguns estados, por adicional de pagamento.

> Dee registrou 14.5 horas extras. A média dela em quatro períodos é 2. São 12.5 horas acima do normal, cerca de USD 560 a mais. É real ou um problema de marcação?

### Anomalias no cadastro de pagamento

- **Taxa mudou desde a última folha.** Dispara com qualquer mudança, para cima ou para baixo, com as duas taxas e a data de vigência.
- **Classificação mudou** — de horista para mensalista ou de funcionário para prestador.
- **Pessoa nova sem registro de contratação.**
- **Pessoa da última folha ausente nesta.**
- **Folga remunerada além do saldo disponível.** O saldo é o número da fonte da folha (`get_time_off_balances` do Gusto; saldos das políticas do QuickBooks Payroll), nunca uma estimativa a partir das regras de acúmulo.
- **Mensalista com horas registradas** que sugerem uma semana parcial não remunerada.

> A taxa de Luis aparece como USD 32.00 neste período e USD 29.50 no período passado. Se esse aumento é real, eu uso. Se não, são USD 100 por semana sobre os quais prefiro perguntar.

### Conferências cruzadas

- **O pagamento bruto variou mais de 10% em relação ao período anterior** no nível da folha, com o causador citado.
- **Horas de mão de obra que não conciliam com as horas dos trabalhos**, quando o negócio controla mão de obra por trabalho.
- **Um trabalho com mão de obra lançada, mas sem ordem de serviço ativa.**

---

## Como um alerta é redigido

Quatro partes, sempre:

1. **Quem** — o nome da pessoa
2. **Quando** — a data ou o turno específico
3. **O quê** — os dois números, quando existem dois números
4. **Quanto custa** — o impacto em dinheiro, quando dá para calcular com honestidade

Um alerta sem nome e data é ruído. Um alerta sem valor em dinheiro é difícil de priorizar. Um alerta com um valor inventado é pior do que alerta nenhum: se as horas são desconhecidas, o custo é desconhecido, e é isso que se diz.

---

## Apresentar os alertas

Agrupe por pessoa, não por tipo de alerta. O dono pensa em pessoas: "o que há com o Marcus", não "me mostre todas as marcações ausentes".

Ordene as pessoas pelo tamanho da questão em aberto: horas desconhecidas primeiro, depois grandes variações em dinheiro, depois o resto.

Pergunte sobre cada um em separado e registre a resposta. Juntá-los em uma confirmação anula o propósito, porque o dono vai ler por cima.

---

## Casos-limite do cálculo de hora extra

| Situação | Tratamento |
|---|---|
| Mudança de taxa no meio da semana | O adicional de hora extra usa a taxa média ponderada da semana, a menos que o dono especifique outra coisa |
| Duas taxas em uma semana (oficina e campo) | O mesmo: média ponderada, e diga que taxas entraram |
| Estados com hora extra diária | Vale a regra do dono. Se ele não declarou uma, aplique a hora extra semanal e diga isso de forma explícita |
| Turno que atravessa a meia-noite | As horas pertencem ao dia de início, a menos que a política do dono seja diferente |
| Folga remunerada em uma semana com hora extra | A folga remunerada em geral não conta para as horas extras. Declare a suposição |
| Adicional de feriado | Só se o dono tiver uma política declarada. Nunca suposto |

**Sempre que uma regra for suposta e não declarada, diga qual foi aplicada.** Um dono que vê "apliquei hora extra semanal, sem regra diária registrada" corrige em cinco segundos. Um dono que só vê um total não consegue.
