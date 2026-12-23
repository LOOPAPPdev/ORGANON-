# Ajuste de tom

Lógica de pontuação e orientações de tom dos e-mails de cobrar-faturas.

## Pontuação

Pontue cada cliente com o histórico de pagamentos do QuickBooks dos últimos 12 meses. Exija no mínimo 3 faturas para pontuar; com menos de 3, o padrão é `occasionally-late`.

| Pontuação | Critério |
|---|---|
| `good-payer` | Pagou no prazo ou antes em ≥ 75% das faturas |
| `occasionally-late` | Pagou com atraso em 25–50% das faturas, ou menos de 3 faturas registradas |
| `repeat-late` | Pagou com atraso em > 50% das faturas |

"No prazo" significa pagamento recebido até a data de vencimento da fatura.

## Tom por pontuação

| Pontuação | Tom | Caráter |
|---|---|---|
| `good-payer` | Gentil | Amigável, supõe esquecimento. Abre com compreensão. |
| `occasionally-late` | Neutro | Profissional, sem julgamento. Acompanhamento factual. |
| `repeat-late` | Firme | Direto, dá um prazo. Sem calor, sem acusação. |

## Linhas de assunto

- Gentil: `Lembrete rápido: fatura nº [N], no valor de $[valor]`
- Neutro: `Acompanhamento: fatura nº [N] — $[valor] em atraso`
- Firme: `Aviso de atraso: fatura nº [N] — $[valor] ([X] dias de atraso)`

## Estrutura do corpo (todos os tons)

Todo lembrete inclui: número(s) da fatura, valor total devido, vencimento original, dias de atraso e link ou instruções de pagamento.

Acréscimos por tom:
- **Gentil**: uma frase de reconhecimento ("Sei que a correria é grande")
- **Neutro**: nenhum; só fatos
- **Firme**: uma frase de prazo ("Por favor, pague até [data]")

Uma chamada para ação por e-mail. Nunca duas.

## Regra de consolidação

Se um cliente tem várias faturas vencidas, junte-as em um só e-mail. Liste cada fatura (número, valor, vencimento) e depois diga o total somado. Use a pontuação do cliente, não a da fatura mais atrasada.
