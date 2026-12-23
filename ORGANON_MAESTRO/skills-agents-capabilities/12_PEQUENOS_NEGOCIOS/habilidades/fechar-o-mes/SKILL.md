---
name: fechar-o-mes
description: >
  Fecha a contabilidade e a transforma em decisão, em uma cadeia de três elos:
  conciliar-o-mes concilia o sistema contábil com todos os meios de pagamento conectados e
  escreve a narrativa do resultado; prever-fluxo-de-caixa atualiza a previsão de 30/60/90
  dias com os números recém-fechados, não com os brutos; e criar-relatorio publica e
  distribui o pacote de fechamento. Exige um sistema contábil (MYOB, NetSuite, QuickBooks,
  Xero ou Zoho Books) e usa Gusto, PayPal, Ramp, Shopify, Square e Stripe quando
  conectados; sem eles, usa extratos ou CSVs enviados. Ative com "feche o mês",
  "fechamento mensal", "feche a contabilidade", "concilie", "envie o pacote de fechamento
  ao meu contador" ou quando o dono perguntar por que a receita ou a margem mudou no mês
  passado. O dono que quer só a conciliação e seus alertas, sem atualizar a previsão nem
  distribuir o pacote, vai direto para conciliar-o-mes.
---

Rode a cadeia do fechamento mensal. Feche, depois faça a previsão com a contabilidade fechada, depois publique. A ordem é o produto.

Interprete os argumentos:
- `--month` (padrão: mês-calendário anterior) — `YYYY-MM`
- `--save-to` (padrão `files`) — `files` (Drive / OneDrive), `desktop` ou `both`

**Um sistema contábil é obrigatório** — MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, o que estiver conectado; são equivalentes (`../../compartilhado/neutralidade-de-conectores.md`). Se nenhum estiver acessível, pare e diga isso. Conciliação sem sistema contábil não é fechamento. Ofereça o caminho por CSV de `conciliar-o-mes` em vez de produzir um pacote parcial. Se houver dois sistemas contábeis conectados, pergunte qual guarda a contabilidade a fechar e cite-o no pacote.

## Etapa 1 — Fechar e conciliar (conciliar-o-mes)

Rode `conciliar-o-mes` para o mês desejado, do começo ao fim.

- **Entra:** o mês desejado.
- **Sai:** a tabela de conciliação, os itens apontados (sem categoria, duplicidades suspeitas, comprovantes faltantes), a narrativa do resultado e o pacote de fechamento em XLSX com PDF de uma página.
- **Aprovação:** vale a aprovação da Etapa 6 do próprio `conciliar-o-mes`. O dono trata cada item apontado, ou o pula explicitamente, antes que algo adiante rode.

**Esta etapa é dona dos números.** Nada depois na cadeia recategoriza uma transação nem refaz a receita.

### O bloqueio antes da Etapa 2

Não comece a previsão até o dono aprovar o fechamento. Diga com clareza o que está esperando:

> "A contabilidade de abril está fechada: USD 3,200 em diferenças resolvidas, dois comprovantes ainda faltando. Posso atualizar sua previsão de caixa com estes números fechados?"

Se ainda houver itens abertos, cite-os e pergunte se deve prever mesmo assim. Uma previsão feita com onze transações sem categoria é uma previsão feita com um palpite, e o dono merece saber qual das duas está recebendo.

## Etapa 2 — Prever com a contabilidade fechada (prever-fluxo-de-caixa)

Rode `prever-fluxo-de-caixa` usando o mês conciliado como base histórica.

- **Entra:** os números do mês fechado na Etapa 1: prazos reais de recebimento, custos fixos reais conforme classificados, atraso real dos repasses.
- **Sai:** a previsão de 30/60/90 dias com faixas de confiança e riscos nomeados.
- **Aprovação:** nenhuma. A previsão só lê dados.

**Diga no resultado por que a ordem importa.** Uma previsão feita com a contabilidade bruta herda toda despesa mal classificada e todo repasse sem par. Rodar depois do fechamento significa que o histórico de prazos é real e o piso de custos fixos está certo. Uma linha basta:

> "Esta previsão usa a contabilidade fechada de abril, então os prazos de recebimento e o piso de custos refletem números conciliados, não o registro bruto."

Se o fechamento revelou algo que muda a previsão (uma cobrança duplicada de fornecedor removida, um repasse enfim conciliado), destaque a diferença em relação à previsão do mês passado.

## Etapa 3 — Publicar e distribuir (criar-relatorio)

Rode `criar-relatorio` para montar e entregar o fechamento.

- **Entra:** a narrativa do resultado e o pacote da Etapa 1, a previsão da Etapa 2.
- **Sai:** o pacote de fechamento unificado: primeiro o resumo na conversa, depois a planilha. Salve a definição para que o fechamento do próximo mês publique o mesmo pacote sem nova descrição.
- **Aprovação:** salvar no drive do próprio dono é automático. **Enviar ao contador ou a qualquer outra pessoa não é**: redija a mensagem, mostre e espere.

Una, não grampeie. O pacote se lê assim: como foi o mês, o que a contabilidade diz, como ficam os próximos 90 dias a partir dela e o que ainda está aberto.

Exemplo, Okonkwo Mechanical: "Abril fechou em USD 84,200, alta de 6% sobre março. A margem ficou em 38%. Dois comprovantes pendentes. A previsão de 30 dias é de USD 11,400 líquidos no ponto médio; os USD 12,400 da Rosewood são o que decide."

## O que não fazer

- **Não preveja antes de o fechamento ser aprovado.** A ordem é toda a razão de isto ser uma cadeia.
- **Não corrija sozinho um item apontado.** Mostre a lacuna, recomende a ação, espere.
- **Não apague uma duplicidade suspeita sem confirmação explícita.** Mostre os dois registros lado a lado.
- **Não refaça um número adiante.** A Etapa 1 é dona da contabilidade; as etapas seguintes a citam.
- **Não envie o pacote ao contador sem aprovação.**
- **Não prossiga sem um sistema contábil.** Diga o que falta, por categoria, e ofereça o caminho por CSV.

## Saída

Termine com um resumo de um parágrafo: receita e margem, lacunas ainda abertas, o ponto médio da previsão de 30 dias e o maior risco dela, e os caminhos dos arquivos. Se algo foi pulado em vez de resolvido, liste para o dono poder voltar a isso.

Apresente também o fechamento unificado como um artefato HTML no estilo de artefato da casa (`../../compartilhado/estilo-do-artefato.md`), como complemento do resumo na conversa e dos arquivos do pacote, nunca no lugar deles. Receita, percentual de margem e o ponto médio da previsão de 30 dias são blocos de número, com a comparação como linha de contexto; a conciliação e os itens apontados são uma tabela com valores em tabular-nums e uma etiqueta de situação por linha (good conciliado, warn pulado, critical não resolvido); a previsão de 30/60/90 ganha painel próprio; a lista de itens abertos fecha a página.

## Depois da execução

Uma linha: o mês está fechado, a previsão atualizada, o pacote publicado. Depois, o próximo passo mais relevante, com no máximo outros dois próximos:

- Se a previsão apontou risco na folha: "consigo pagar a folha?" roda `/planejar-folha`.
- "Quem me deve dinheiro?" roda `cobrar-faturas` nos recebíveis que o fechamento acabou de confirmar.
- "O pacote semanal, com agendamento" roda `/entregar-relatorios` para que estes números se repitam.

No máximo três ofertas. Nunca repita uma oferta que o dono recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
