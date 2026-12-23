# Entrada das folhas de horas

Definir o período, a lista de pessoas e trazer as horas de onde quer que estejam.

---

## Preparação do período

Confirme os quatro antes de puxar qualquer coisa:

- **Início e fim do período** — datas inclusivas
- **Data de pagamento** — quando o dinheiro de fato cai
- **Frequência de pagamento** — semanal, a cada duas semanas, duas vezes por mês, mensal
- **Quem está nesta folha** — horistas, mensalistas ou ambos

"A cada duas semanas" e "duas vezes por mês" se confundem o tempo todo. A cada duas semanas são 26 folhas por ano. Duas vezes por mês é no dia 15 e no último dia, 24 folhas. Se o dono disser "duas vezes por mês" e o último período foi do dia 1 ao dia 14, pergunte em vez de supor.

**Os limites do período importam mais no fim do mês.** Uma semana que atravessa o dia 31 tem horas em dois meses para o custo por trabalho, mas um só pagamento. Mantenha o período inteiro e deixe a sincronização contábil tratar da divisão.

---

## Lista de pessoas

Puxe a lista de funcionários ativos e compare com a última folha.

| Mudança | O que fazer |
|---|---|
| Contratação no meio do período | Confirme a data de início e que as horas antes dela estão excluídas |
| Desligamento | Confirme a data final, o pagamento de folga remunerada não usada, se devido, e se o pagamento final tem prazo diferente pelas regras do estado |
| Afastado | Confirme se é remunerado ou não e se há consumo de folga remunerada |
| Alguém pago no período passado, ausente agora | Sinalize. É ou um desligamento que ninguém registrou ou uma folha de horas ausente |
| Alguém novo sem registro de contratação | Sinalize. Nunca pague uma pessoa que não está na lista |

---

## Fonte: Gusto

Antes de puxar qualquer coisa, chame `list_payroll_blockers` e traduza os bloqueios para linguagem simples conforme a Etapa 2 do SKILL.md; são eles que decidem se a folha é preparada no Gusto ou sai como folha de conferência.

Depois puxe `list_employees` e `list_pay_schedules`. Qualquer um vazio em uma empresa que informa um número de pessoas, ou uma chamada de bloqueios que dá erro, significa que a fonte não está entregando: pare o caminho do Gusto e diga isso; o caminho da folha de conferência é o resultado.

Puxe, ferramenta por ferramenta:

| Entrada | Ferramenta | Leia assim |
|---|---|---|
| Horas | `list_time_records` (início e fim do período) | Verifique `source` primeiro. `native`: turnos com entrada, saída, intervalos. `third_party`: folhas de horas; `get_time_sheet` no id de nível superior de uma folha para as linhas por dia. `none`: não há horas aqui, use o caminho da planilha. |
| Ausências gozadas | `list_time_off_requests` (período, `status: approved`) | Cada dia aprovado é pago como folga remunerada ou licença médica, não como trabalhado. Pendente é um alerta. As observações são retidas pela ferramenta; não as peça. |
| Saldos | `get_time_off_balances` | Disponível, acumulado, usado, pendente por política. Os nomes das políticas precisam do escopo time-off-policies; sem ele, compare pelo uuid da política. Alimenta a verificação de saldo excedido. |
| Pessoas, taxas, classificações | `list_employees` e as remunerações | Situação de emprego e indicador de ativo são campos separados (abaixo). |
| Folha anterior | `list_payrolls`, `get_payroll` | Os totais por pessoa da última folha processada, para a comparação. |

Uma marcação ausente que o dono preenche é gravada com `record_time`, conforme a Etapa 2 do SKILL.md: só horários declarados pelo dono, mostrados antes. Os parâmetros exigidos e as ciladas de id e de releitura estão na linha `record_time` de `../../../compartilhado/formatos-de-chamada.md`; este arquivo não os repete.

As taxas vêm do Gusto, nunca da folha de horas. Uma taxa escrita em uma folha de horas em papel é uma anotação, não um registro.

---

## Fonte: QuickBooks Payroll

Em pé de igualdade com o Gusto, não um caminho menor. Puxe a lista de funcionários, o tipo de pagamento e a taxa com a frequência, a situação de emprego, os saldos das políticas de folga, o calendário e a frequência de pagamento e a última folha concluída para a comparação com o período anterior. O detalhe da folha traz pagamento bruto por funcionário, horas e a origem dessas horas, então um registro vindo de folha de horas se distingue de um manual.

Aqui também as taxas vêm do registro da folha, nunca da folha de horas.

Três coisas a acertar nesta fonte:

- **Situação de emprego e indicador de ativo são campos separados.** Alguém marcado como ativo ainda pode estar fora da folha ou em licença remunerada. Leia os dois antes de incluir alguém.
- **Um funcionário pode ter muitas taxas de pagamento.** A maioria com zero horas. Totalize pela taxa que tem horas, não pela primeira devolvida.
- **A lista de funcionários é paginada.** Leia todas as páginas antes de totalizar; uma lista parcial deixa de pagar em silêncio quem ficou no fim.

---

## Fonte: envio de planilha

O caminho alternativo, e um caminho comum. Equipes pequenas usam papel, uma planilha compartilhada ou a foto de um quadro branco.

Aceite qualquer formato razoável e faça a correspondência. Colunas esperadas, seja qual for o nome:

- Nome ou ID do funcionário
- Data
- Hora de entrada, hora de saída
- Minutos de intervalo ou um indicador de que os intervalos já foram descontados
- Horas, se a planilha já estiver totalizada
- Trabalho, classe ou centro de custo, se controlado
- Tipo de pagamento: normal, folga remunerada, feriado, não remunerado

**Pergunte que convenção a planilha usa para os intervalos.** Uma planilha que já desconta o almoço, processada como se não descontasse, tira de todos meia hora por dia. Essa única pergunta evita o erro de envio mais comum que existe.

Quando a planilha já estiver totalizada, ainda assim recalcule a partir das marcações quando elas existirem. Quando só houver totais, use-os e diga isso: as verificações de anomalia que dependem dos horários não vão rodar, e o dono deve saber que redes de segurança estão desligadas.

---

## Normalizar

Produza uma linha por pessoa por dia:

```
person | date | in | out | break_min | regular | ot | pto | holiday | job
```

Regras que mantêm isto honesto:

- Um turno que atravessa a meia-noite pertence ao dia em que começou, a menos que a política do dono diga outra coisa
- Registros sobrepostos de uma pessoa nunca são unidos automaticamente; são sinalizados
- Uma linha com entrada e sem saída tem as horas registradas como desconhecidas, não estimadas
- O arredondamento segue a política declarada do dono; sem política, não arredonde nada

---

## Exemplo resolvido

Okonkwo Mechanical, semana encerrada em 15 de mar, cinco na equipe.

- Gusto não conectado. Ray enviou uma planilha compartilhada com horários de entrada e saída, intervalos não descontados.
- Confirmado: intervalos de 30 minutos não remunerados, todo dia, sem marcação.
- Lista igual à do período passado, exceto uma aprendiz nova, Dee, que começou na quarta-feira.
- Uma linha de Marcus em 12 de mar tem entrada às 6:40 AM e nenhuma saída.

Relatado: 5 pessoas, 214 horas legíveis, 1 turno sem saída (Marcus, quinta-feira), 1 contratação cujas horas confirmar (Dee, começou em 12 de mar).
