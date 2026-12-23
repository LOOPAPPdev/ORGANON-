---
name: preparar-folha
description: >
  Deixa a folha pronta para rodar sem que ninguém receba a menos: puxa as horas do Gusto,
  do QuickBooks Payroll ou de uma planilha enviada, soma horas normais, extras e folgas
  remuneradas por pessoa, aponta toda anomalia que encontra (batidas faltantes, picos de
  hora extra, mudanças de valor, admissões e desligamentos no meio do período, horas fora
  da escala) e prepara a folha para o dono aprovar linha por linha antes de qualquer valor
  se mover. Anomalias são sempre mostradas, nunca corrigidas em silêncio. Depois que o
  dono roda a folha, o lançamento vai para o sistema contábil ou para o contador. Use
  sempre que surgir folha de pagamento: "rode a folha", "a folha vence", "confira os
  pontos", "todos bateram a saída?", "quantas horas a equipe fez", "por que a folha está
  tão alta esta semana", "preciso pagar o pessoal na sexta". Use depois de
  prever-fluxo-de-caixa quando o dono se preocupa se a folha será coberta.
---

# Preparação da folha

Acerte as horas antes que alguém seja pago.

A folha é o fluxo financeiro com menos margem para erro. Uma fatura errada é corrigida na semana que vem. Um pagamento errado é uma pessoa que não consegue pagar o aluguel, e é o jeito mais rápido de um dono perder uma equipe. Tudo nesta habilidade é construído em torno dessa assimetria: a máquina monta e confere, o dono decide.

## Etapa 1 — Fixar o período antes de tudo

Confirme as datas de início e fim do período de pagamento, a data de pagamento e quem está nesta folha. Errar o período duplica ou pula uma semana do pagamento de alguém, e é um erro surpreendentemente fácil quando um período atravessa o fim do mês.

Confirme também a lista de pessoas: contratados que começaram no meio do período, desligados, afastados. Veja `referencias/entrada-de-horas.md`.

## Etapa 2 — Puxar as folhas de horas

**Com o Gusto conectado**, primeiro pergunte ao próprio Gusto o que está no caminho: chame a verificação de bloqueios da folha dele (`list_payroll_blockers`) antes de montar qualquer coisa. Se voltarem bloqueios, traduza cada um para linguagem simples: o que significa, quem resolve e onde. Por exemplo: "check payments unsupported" significa que esta empresa paga com cheque em papel, o que a integração não consegue preparar, então o dono roda essa parte diretamente no Gusto; "bank account not connected via Plaid" significa que o dono conecta o banco nas configurações do Gusto; "hourly employees unsupported" pode bloquear no nível da conta mesmo quando esta folha é só de mensalistas. Bloqueios são um sinal de encaminhamento, não uma falha: a folha ainda é montada e validada aqui, e o entregável passa a ser a folha de conferência acompanhada da lista de bloqueios.

Depois puxe as entradas do período, cada uma da própria ferramenta. **Horas:** `list_time_records` para o período de pagamento; leia o campo `source` antes de qualquer outra coisa. `native` devolve turnos com entrada, saída e intervalos; `third_party` devolve folhas de horas do parceiro de controle de ponto da empresa, e `get_time_sheet` dá os itens por dia de qualquer uma delas (recusa ids de turno nativos); `none` significa que o Gusto não guarda horas desta empresa, então o caminho da planilha abaixo as fornece. **Ausências:** `list_time_off_requests` para o período com `status: approved`; todo dia aprovado é pago como folga remunerada ou licença médica, nunca como trabalhado, e um pedido pendente é um alerta, não um dia pago. **Saldos:** `get_time_off_balances`, contra o qual a verificação "folga remunerada além do saldo disponível" da Etapa 4 lê. **Taxas e classificações:** a lista de `list_employees` com as remunerações de cada pessoa. As taxas vêm do Gusto, nunca de uma folha de horas. Os formatos de chamada estão em `../../compartilhado/formatos-de-chamada.md`.

**Uma marcação ausente que o dono pode preencher.** Quando a Etapa 4 sinaliza um turno sem saída e o dono dá os horários reais, `record_time` os grava: só os horários que o dono declarou, mostrados a ele antes, e como um `update` do turno existente em vez de um segundo registro. Os parâmetros que recusam se faltarem (fuso horário, trabalho no controle do próprio Gusto, qual id conta como o turno) e a única cilada de releitura (as horas confirmadas de um prestador voltam com horários em branco; não grave de novo) estão na linha `record_time` de `../../compartilhado/formatos-de-chamada.md`. Leia essa linha antes da chamada. É o único jeito pelo qual a habilidade muda uma marcação; um horário suposto nunca é gravado.

**Depois prove que a fonte está devolvendo os dados antes de preparar qualquer coisa.** Puxe a lista de pessoas (`list_employees`) e os calendários (`list_pay_schedules`). Uma empresa que informa um número de pessoas enquanto qualquer das listas volta vazia, ou uma chamada de bloqueios que dá erro em vez de responder, é uma fonte de folha que está conectada, mas não está entregando. Pare o caminho de preparação, diga isso em uma linha ("O Gusto está conectado, mas não devolveu funcionários nem calendários de pagamento, então não consigo preparar uma folha nele") e ofereça o caminho da planilha abaixo. Nunca monte uma folha a partir de uma lista vazia e nunca trate um selo verde de conexão como prova de que os dados estão lá.

**Com o QuickBooks Payroll conectado**, puxe os mesmos campos de lá. Duas falhas diferentes se parecem aqui, e o dono as ouve de formas diferentes. Uma **fonte vazia** (as listas do Gusto voltam sem linhas em uma empresa que informa um número de pessoas) é uma lacuna de dados: diga isso e use a folha de conferência. Uma **fonte que se contradiz** é um defeito da ferramenta: `qbo_payroll_get_company_payroll_readiness` respondendo `has_employees: false` e `run_payroll_ready: false` enquanto `qbo_payroll_get_employees` na mesma empresa devolve um `total_count` de 50 não podem ser ambos verdade. Isto independe de quantos dados a empresa tem. Quando acontecer, use a lista de funcionários como lista de pessoas (é a chamada que devolveu linhas), não prepare uma folha enquanto a prontidão disser que não está pronta e diga os dois números ao dono em uma linha, para que a contradição fique registrada em vez de escondida atrás de "não está pronta". Depois siga o caminho da planilha abaixo com essa lista: uma folha de conferência validada que o dono digita no QuickBooks Payroll é o resultado, o mesmo de uma fonte vazia. É uma fonte de primeira classe, não uma alternativa. Ela traz a lista completa de funcionários com tipo de pagamento, taxa e frequência, situação de emprego e saldos das políticas de folga; o calendário de pagamento e a frequência dele; e a última folha concluída com pagamento bruto por funcionário, horas e as linhas de impostos. Quando as horas vieram de uma folha de horas, o registro diz isso, que é do que as verificações de anomalia da Etapa 4 precisam.

Dois cuidados específicos desta fonte. Os funcionários têm uma situação de emprego separada de um indicador de ativo, então alguém marcado como ativo ainda pode estar fora da folha ou em licença remunerada; leia os dois antes de pôr alguém na folha. E um único funcionário pode ter uma dúzia ou mais de taxas de pagamento, a maioria com zero horas, então totalize pela taxa que de fato tem horas em vez da primeira taxa listada.

**Sem nenhum dos dois**, aceite uma planilha ou um CSV enviado. É um caminho com suporte completo: uma folha de conferência validada que o dono digita no provedor de folha dele é um resultado completo. Muitas equipes pequenas ainda usam uma folha de horas em papel fotografada no fim da semana, e isso também funciona.

Normalize em uma linha por pessoa por dia: data, entrada, saída, intervalo, horas normais, horas extras, folga remunerada e o trabalho ou a classe, se o negócio controla mão de obra por trabalho.

## Etapa 3 — Totalizar as horas

Calcule horas normais, extras, em dobro, folga remunerada, feriado e tempo não remunerado por pessoa, depois por equipe, depois pela folha.

As regras de hora extra variam por estado e por como o negócio classifica as pessoas, e errá-las paga alguém a menos. Use a regra declarada pelo dono e, quando não houver uma, use o padrão simples de hora extra semanal e diga que regra aplicou. `referencias/regras-de-anomalia.md` cobre os casos-limite do cálculo: mudanças de taxa no meio da semana, dias com vários trabalhos e turnos que atravessam a meia-noite.

**Nunca preencha uma marcação ausente com um horário suposto.** Um turno com entrada e sem saída tem horas desconhecidas, e horas desconhecidas é o que se relata.

## Etapa 4 — Sinalizar toda anomalia

Este é o núcleo da habilidade. Rode a verificação completa de `referencias/regras-de-anomalia.md` e mostre tudo que ela achar, cada item com o nome da pessoa, a data e o que especificamente parece errado:

- Marcações ausentes e turnos sem saída
- Hora extra acima do padrão normal desta pessoa, com os dois números
- Zero horas para alguém que normalmente trabalha
- Horas bem acima do que a escala pedia
- Mudanças de taxa desde a última folha
- Registros duplicados ou sobrepostos
- Folga remunerada além do saldo disponível
- Alguém pago no período passado que falta neste
- Uma pessoa nova aparecendo sem registro de contratação

**Os alertas vão ao dono. Nunca são corrigidos em silêncio.** Uma marcação esquecida tem uma resposta real que só o funcionário e o dono conhecem, e um palpite plausível no meio disso vira um pagamento errado que parece correto no relatório.

## Etapa 5 — Mostrar a folha antes de aprová-la

Apresente a folha de conferência: pessoa por pessoa, horas por tipo, pagamento bruto e cada alerta ligado à pessoa a quem pertence. Depois os totais: total de horas, total bruto, impostos e contribuições do empregador, se disponíveis, dinheiro total necessário e a data de pagamento.

Compare com o período anterior e explique qualquer variação acima de 10%. Uma folha que saltou USD 4,000 tem um motivo, e o dono deve ouvi-lo desta habilidade em vez de achá-lo no saldo do banco.

Se houver dados de caixa, diga se a folha cabe. Se não houver, diga isso com clareza em vez de dar a entender que está tudo bem.

## Etapa 6 — Resolver os alertas, um por vez

Conduza o dono por cada alerta. Para cada um: o que foi achado, o que significaria deixar como está e o que ele quer que se faça. Registre a resposta e aplique-a.

Não junte os alertas em uma única pergunta "parece bom?". Cada um é o pagamento de uma pessoa.

## Etapa 7 — O ponto de aprovação

**Nada é preparado até que o dono aprove a folha de forma explícita.**

Declare com clareza antes de perguntar: número de pessoas, total de horas, total bruto, dinheiro total saindo da conta, a data de pagamento e a contagem de alertas que ele escolheu deixar em aberto.

Depois pergunte. Um dono que quer pular este ponto deve ouvir, uma vez e sem sermão, que ele permanece porque uma folha errada não é algo que se possa desfazer depois que o depósito direto cai.

Com o Gusto conectado, prepare a folha: ache a folha não processada com `list_payrolls` filtrado por `processing_statuses: unprocessed` e um `end_date` algumas semanas à frente (o filtro de data dele é pelo período de pagamento, e uma chamada sem filtro pode perder um período que ainda não acabou), pegue a de data de pagamento mais próxima, leia-a com `get_payroll` e depois grave as horas aprovadas, a folga remunerada e quaisquer linhas de bônus com `update_payroll`. Dois formatos importam e ambos estão em `../../compartilhado/formatos-de-chamada.md`: os valores **substituem** em vez de somar, então "dê mais cinco horas à Maria" significa enviar o novo total dela, mostrado antes ao dono como "40 → 45"; e uma folha cuja lista de pessoas ainda não foi materializada recebe uma chamada `update_payroll` vazia para preenchê-la antes da verdadeira. Não toque em `run_payroll`: esse é o botão do dono, no Gusto. Com o QuickBooks Payroll conectado, o conector tem as leituras (pessoas, taxas, calendários, prontidão, última folha) e nenhuma gravação para preparar a folha, então o resultado ali é a folha de conferência validada que o dono digita; é o que o conector tem hoje, não um caminho menor. **Quem envia é o dono**, nos dois sistemas. Sem nenhum dos dois, produza a folha de conferência validada para digitação manual. Se os bloqueios do Gusto da Etapa 2 impedirem a preparação pela conexão, a folha de conferência validada mais a lista de bloqueios em linguagem simples é o resultado; diga isso sem tratá-lo como falha.

## Etapa 8 — Sincronizar com a contabilidade

Depois que a folha for enviada, lance o registro contábil no sistema: salários brutos, impostos do empregador e a mão de obra alocada a trabalhos. Teste a capacidade, não a marca: um sistema contábil conectado cujo conector não tem caminho para gravar lançamentos não consegue receber o registro, então diga isso em uma linha e entregue o lançamento equilibrado ao dono ou ao contador para digitar; um resultado completo, não uma falha. Confirme que os valores batem com o que de fato rodou, não com o que foi proposto: eles diferem sempre que o dono editou algo no último passo.

## O que não fazer

- **Não adivinhe uma marcação, uma taxa ou uma classificação.** Horas desconhecidas são citadas com a pessoa e a data.
- **Não corrija uma anomalia em silêncio,** nem uma que pareça óbvia. O dono pode saber algo que você não sabe.
- **Não envie a folha.** Prepare-a; quem envia é o dono. `run_payroll` nunca é chamado por esta habilidade. Isto vale para o QuickBooks Payroll exatamente como vale para o Gusto: um sistema de folha conectado não é permissão para rodar a folha.
- **Não envie uma diferença a `update_payroll`.** Os valores dele substituem. Calcule o novo total a partir de `get_payroll`, mostre os dois números, envie o total.
- **Não grave uma marcação que o dono não declarou.** `record_time` leva só horários que o dono deu, e só depois de ele ver o registro.
- **Não leia uma taxa de pagamento sem conferir as horas ligadas a ela.** No QuickBooks Payroll, uma pessoa pode ter muitas taxas com zero horas na maioria.
- **Não enterre alertas em um resumo.** Ligue cada um à pessoa que ele afeta.
- **Não junte a revisão dos alertas.** Uma decisão por pessoa por questão.
- **Não trate a falta de um conector como impedimento.** Entra uma planilha, sai uma folha de conferência validada: é um caminho planejado.
- **Não pule a comparação com o período anterior.** Uma grande variação sem explicação é o aviso mais útil que existe.
- **Não prepare uma folha a partir de uma fonte que informa funcionários, mas não devolve nenhum.** Um selo de conectado não são dados. Diga que a fonte não está entregando e use o caminho da planilha.
- **Não reproduza o SSN, a data de nascimento, o endereço residencial ou o número de conta ou cartão de um funcionário** na folha de conferência, na conversa ou em qualquer página apresentada. Os dados do Gusto e do QuickBooks Payroll os trazem; passe por eles sem usar (`../../compartilhado/dados-pessoais.md`).

## Saída

**Entregue a folha de conferência validada conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente a folha de conferência como página HTML no estilo da casa: número de pessoas, total bruto e dinheiro saindo da conta como blocos de número, cada pessoa em uma linha com horas e pagamento em tabular-nums, e uma etiqueta em cada alerta ligado à pessoa a quem pertence. Os bloqueios, quando o Gusto os informa, ganham um painel próprio em linguagem simples.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; esta saída é uma folha que o dono aprova pessoa por pessoa.

## Depois da execução

A folha está preparada, os alertas estão resolvidos e o lançamento contábil está feito. Se o caixa era a preocupação na entrada, o próximo passo natural é "consigo pagar a folha?": `/planejar-folha` roda a previsão e a cobrança de faturas antes da próxima folha. Também por perto: "previsão de caixa" (`prever-fluxo-de-caixa`), para ver o que esta folha faz com os próximos 30 dias, e "impostos" (`/preparar-impostos`), quando estimativas trimestrais ou formulários 1099 estiverem vencendo. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Arquivos de referência

- `referencias/entrada-de-horas.md` — busca no Gusto, envio de planilha, preparação de pessoas e período
- `referencias/regras-de-anomalia.md` — toda verificação, o limite dela e como é redigida
- `referencias/formato-da-folha-de-conferencia.md` — o formato da folha de conferência e o bloco de totais
- `referencias/sincronizar-contabilidade.md` — estrutura do lançamento contábil e alocação de custo por trabalho
- `referencias/armadilhas.md` — os erros que pagam uma pessoa a menos ou pagam um período em dobro

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
