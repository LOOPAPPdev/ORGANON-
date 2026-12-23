# Passagens entre habilidades

Todos os defeitos daqui aparecem só quando um **comando** roda do começo ao fim. Nenhum deles
existe dentro de uma única habilidade, e é esse o ponto. Uma cadeia não são as suas etapas. São as junções entre
elas, e é nas junções que moram as respostas erradas.

Três formas, na ordem em que mais causam problemas.

---

## 1. Duas habilidades, dois universos, um número

Uma cadeia leva um valor da Etapa 1 para a Etapa 2 para que "as duas metades se guiem por um
só número". Essa instrução está certa quando as duas metades medem a mesma coisa e é
catastrófica quando não medem.

Mesmo trimestre, mesmo negócio:

| Fonte | Receita do Q2 2026 |
|---|---|
| Resultado no QuickBooks — a empresa inteira | USD 971,794 |
| Shopify — a loja online | USD 23,653 |

O Shopify é **2.4%** do negócio. Uma torrefação com quatro cafés e uma carteira de
atacado vende quase nada online, e isso é normal, não um defeito.

Agora entregue o número do QuickBooks a uma habilidade de crescimento e peça o retorno
do marketing. O gasto com anúncios é dividido em USD 971,794 de receita que os anúncios não
poderiam ter produzido. Uma campanha com retorno real de 4.7× informa **194×**. O
número é enorme, lisonjeiro e totalmente fictício, e é o número
que o dono usa para decidir o orçamento do próximo trimestre.

**A regra.** Um total pode ser passado adiante como *contexto*. Ele nunca pode virar o
denominador de uma razão calculada por uma habilidade que mede um universo menor.
Toda taxa (retorno sobre o gasto, conversão, receita por canal, participação do
produto) é calculada sobre a base que aquele canal pode realmente alcançar, e o
resultado cita as duas:

> *"A receita online foi USD 23,653 dos USD 971,794 do trimestre. O retorno dos anúncios abaixo é
> sobre o número online, porque é a única receita que estas campanhas
> poderiam alcançar."*

Uma frase, e um conselho lê o número corretamente.

**O sinal.** Uma razão que sai uma ordem de grandeza melhor do que o
setor poderia ter. Antes de relatá-la, confira o que entrou no
denominador.

---

## 2. Uma recorrência que ninguém configurou

Nove habilidades oferecem tornar algo recorrente. `/entregar-relatorios` confirma em voz
alta: *"Salvo. Isto roda na primeira segunda-feira de cada mês."*

Nada roda. **Não existe agendador neste plugin.** Nenhuma habilidade define um, nenhum
recurso do ambiente é citado, e salvar a palavra "semanal" na definição de um relatório
guarda um texto; não acorda nada em uma segunda-feira.

A falha é silenciosa e lenta. O dono diz sim, ouve "salvo" e para de
produzir o relatório à mão, porque agora está resolvido. Nada chega. Ele
supõe que não viu, depois supõe que o plugin está quebrado, e tem razão.
`/entregar-relatorios` cita exatamente essa falha no próprio texto — *"uma segunda-feira silenciosa parece
defeito do plugin, e o dono deixa de esperar"* — e depois a
causa.

**A regra.** Nunca diga ao dono que um agendamento está configurado, a menos que algo tenha
sido agendado de verdade.

- **Quando o ambiente oferece tarefas agendadas reais**, crie uma e confirme
  o que ela fará e quando: *"Pronto. Segunda às 7h, e chega nesta
  conversa."*
- **Quando não oferece**, diga isso com clareza e ofereça o substituto honesto: um
  bloco recorrente no calendário que o lembre de rodar, o que leva uma linha e
  dispara de verdade:

  > *"Não consigo rodar isto sozinho na segunda. Quer um bloco recorrente às 7h de segunda
  > no seu calendário dizendo 'rode o pacote de relatórios'? Aí é uma mensagem
  > sua e trinta segundos meus."*

- **Salve a definição nos dois casos.** Essa parte funciona, e é o que faz
  a nova execução não custar nada — veja o padrão de relatórios salvos de `criar-relatorio`, que
  também trata com honestidade o caso da pasta só de leitura.

Uma recorrência que o dono precisa acionar é um produto real. Uma recorrência que nunca foi
configurada, mas foi dada como pronta, é uma promessa quebrada com pavio de duas semanas.

---

## 3. Horários errados por horas

Nenhuma habilidade deste plugin tem regra sobre fusos horários, e resumos, convites e
lembretes mostram horários.

Um calendário mostra por que isso é grave. Todo evento traz um
deslocamento de **-04:00** (horário do Leste) enquanto o próprio campo `timeZone` diz
**America/Los_Angeles**, e o fuso padrão do calendário é
**America/New_York**. O negócio fica em **Portland**. Três sinais, três
respostas diferentes, em cada evento.

Um 11:00 nesses dados é 08:00 em Portland. Um resumo que mostra a hora
bruta está **três horas errado**, e errado na direção que faz o dono
se atrasar.

Ler um resumo na hora errada é constrangedor. O mesmo defeito em uma ação
externa não tem volta: `selecionar-candidatos` envia convites de entrevista,
`selecionar-candidatos` envia convites de entrevista, `priorizar-contatos` reserva tempo de ligação. Um
candidato que recebe a hora errada da entrevista é um candidato perdido, e nenhum pedido de desculpas
conserta isso.

**A regra.**

1. **Defina o fuso do dono uma vez e lembre-se dele.** Pergunte se não for conhecido.
   Nunca o deduza do padrão do calendário: esse é o fuso em que a conta foi
   criada, não onde o negócio fica.
2. **Confie no deslocamento da data e hora, nunca nos dígitos da hora bruta.** O
   deslocamento não é ambíguo; um rótulo `timeZone` ao lado de um
   deslocamento contraditório é um resíduo e perde.
3. **Converta para o fuso do dono e mostre o fuso** sempre que algo for
   externo ou a reunião tiver participantes: "9:00am PT."
4. **Quando os sinais discordarem, diga isso em vez de escolher.** *"Seu calendário
   guarda estes horários como Leste, mas o rótulo diz Pacífico. Li como 8:00
   no horário de Portland. Vale conferir."* Uma contradição nomeada leva dez segundos para
   verificar. Um palpite silencioso custa uma reunião.

---

## A forma em comum

O mesmo erro de `ausente-nao-e-zero.md`, um nível acima. Lá, um buraco nos
dados foi lido como um fato sobre o negócio. Aqui, um valor verdadeiro no mundo de uma
habilidade é levado ao de outra e lido como verdadeiro lá também.

**Antes de passar algo por uma junção, pergunte o que aquilo mediu, e se a
habilidade que recebe mede a mesma coisa.** Quando a resposta é não, o valor
ainda passa, mas passa como contexto rotulado, nunca como entrada de
cálculo.

---

## Uma ferramenta de agenda que informa um dia cheio como livre

`suggest_time` pode retornar como disponível um dia que tem um
conflito real. Quem confia nessa resposta proporia
(ou reservaria) um horário bem em cima de uma reunião existente, e o dono só
descobriria ao marcar duas coisas ao mesmo tempo.

**Nunca proponha nem reserve um horário só com a resposta de uma ferramenta de sugestão.** Leia os
eventos reais do dia candidato, confirme que o intervalo está livre e só então
mostre o horário ao dono. Isto se soma à regra de fuso acima,
não a substitui: resolva primeiro a hora pelo deslocamento e depois verifique se o horário está
realmente livre.
