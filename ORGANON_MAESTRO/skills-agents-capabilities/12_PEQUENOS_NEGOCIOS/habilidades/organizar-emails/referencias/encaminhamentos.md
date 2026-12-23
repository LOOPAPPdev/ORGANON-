# Encaminhamentos

A caixa de entrada é onde a maioria dos eventos do negócio aparece primeiro. Uma conta, um contato novo, um pedido de agendamento e a reclamação de um cliente chegam todos por e-mail antes de existir em qualquer outro lugar. Isso faz desta habilidade a superfície de gatilho do resto do plugin.

**Todo encaminhamento ganha uma linha no boletim.** Um item que some dentro de outra habilidade sem ser mencionado parece ao dono um e-mail perdido, e um desses desfaz uma semana de confiança.

---

## O que vai para onde

| O que chegou | Vai para | O que essa habilidade faz com ele |
|---|---|---|
| Conta, fatura, extrato de fornecedor, comprovante acima do limite do dono | `processar-contas-a-pagar` | Extrai os itens, classifica, prepara o lançamento e propõe um lote de pagamento para aprovação separada |
| Aviso de formulário do site, consulta recebida, "vocês fazem…" de um desconhecido | `responder-contatos-rapido` | Qualifica, escreve a resposta imediata com horários reais de reunião, aponta os quentes para uma pessoa |
| Pedido de reunião, vai e vem de calendário, pauta de algo já marcado | fica nesta habilidade, sem encaminhamento | A resposta de agendamento é redigida aqui, conforme `redigir-respostas.md`, com qualquer conflito de calendário citado |
| Cliente respondendo sobre uma fatura vencida | `cobrar-faturas` | Cuida da conversa de cobrança e do acordo de pagamento |
| Contrato, acordo de confidencialidade, contrato-quadro ou acordo anexado | `revisar-contrato` | Aponta termos fora do padrão e produz uma versão com marcações |

Tudo que não corresponder fica aqui e passa pela triagem normal.

**Uma consulta encaminhada ainda é só rascunho.** `responder-contatos-rapido` também nunca envia sozinha; uma resposta que nasce nesta caixa espera o sim do dono como todo outro rascunho daqui. O encaminhamento move o trabalho de qualificar, não a permissão de envio.

**Uma conversa de agendamento também nunca sai das mãos do dono.** Esta habilidade redige a resposta; nunca marca, aceita ou recusa nada. Diga que a resposta está redigida e esperando.

---

## Como reconhecer cada um

**Uma conta, não um comprovante.** Uma conta pede dinheiro que ainda não se moveu: um número de fatura, um vencimento, um valor devido, instruções de pagamento. Um comprovante confirma dinheiro que já se moveu. Comprovantes são resolvidos e guardados; contas vão para `processar-contas-a-pagar`. Inverter isso significa que uma conta fica no arquivo até vencer.

**Uma consulta real, não uma proposta de vendas.** Uma consulta descreve o próprio problema e pergunta se o dono pode ajudar. Uma proposta de vendas descreve o produto do remetente. Propostas de vendas são resolvidas e nunca mostradas. Quando for mesmo ambíguo, trate como consulta: o custo de uma qualificação perdida é muito menor do que o de um cliente perdido.

**Uma conversa de agendamento, não a menção de uma data.** "Dá para ser quinta às 14 h" é agendamento. "Terminamos na quinta" não é.

---

## O que passar adiante

Entregue a conversa inteira, não um resumo. A habilidade que recebe precisa do anexo, do endereço do remetente, do histórico completo e dos horários. Um resumo perde o PDF da fatura, que é a única parte de que `processar-contas-a-pagar` precisa de fato.

**No modo colado, entregue o texto colado completo exatamente como o dono o deu** e diga com clareza que o anexo não está lá:

```
Conta da Ferguson → processar-contas-a-pagar. Só tenho o texto colado, não o PDF, então
os itens terão de vir do que está abaixo ou do próprio arquivo.
```

Passe também o que você já sabe, para que o trabalho não se repita:

- Em que grupo você o tinha posto
- Qualquer prazo ou valor que extraiu
- Se alguém do negócio já respondeu

---

## Quando a habilidade que recebe não está instalada

Diga isso pelo nome e fique com o item. Não o descarte nem finja que foi resolvido.

```
Chegaram 2 contas de fornecedores (Ferguson USD 1,847, Sid Harvey USD 612). processar-contas-a-pagar não está
instalada, então deixei as duas em "precisa de você" com os vencimentos já extraídos.
```

O dono então decide se instala ou se trata as contas à mão. De qualquer forma nada se perde, e essa é a promessa que esta habilidade faz.

---

## Exemplo resolvido — Okonkwo Mechanical

A triagem de terça de Ray gerou três encaminhamentos:

- **Fatura #88214 da Ferguson Enterprises, USD 1,847, net 30, vence em 12 de ago** → `processar-contas-a-pagar`. PDF completo anexado, nada classificado ainda.
- **Extrato da Sid Harvey, USD 612** → `processar-contas-a-pagar`. Extrato, não fatura, então ficou sinalizado para Ray confirmar que corresponde às duas contas já pagas.
- **Formulário do site — morador de Alamo Heights, "o ar não gela no andar de cima"** → `responder-contatos-rapido`. Chegou às 11:40 pm, sem resposta, então é o item mais antigo da fila em tempo de resposta.

Os três apareceram no boletim em "encaminhados", com uma linha cada. Ray sabe para onde foram.
