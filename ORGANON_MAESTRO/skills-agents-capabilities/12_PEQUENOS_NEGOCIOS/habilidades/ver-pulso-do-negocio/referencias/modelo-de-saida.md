# Modelo de saída

Esta é a estrutura exata que todo pulso deve seguir. Não reordene as seções. Omita uma seção só se o conector dela não retornou dados; nunca deixe um título vazio.

Variáveis em `{{chaves duplas}}` são espaços a preencher: troque-as pelos valores calculados. Convenção de setas: ▲ subiu, ▼ caiu, ▬ estável (<1% de mudança). Mostre sempre o valor da variação depois da seta.

`{{CCY}}` é o código ISO da moeda do negócio, do bloco `## Contexto do negócio` (`../../../compartilhado/moeda-e-pais.md`) — `AUD`, `GBP`, `USD`. Nunca emita um `$` sozinho.

---

```markdown
# Pulso do negócio — {{dia da semana, dia de mês de ano}}

**Geral: {{🟢|🟡|🔴}} {{situação em uma linha, ex.: "Caixa saudável, uma fatura vencida precisa de atenção."}}}**

## Resumo

- {{Fato mais importante, com número, ex.: "Saldo de caixa de USD 84k, queda de USD 6k na semana: dois pagamentos grandes a fornecedores compensaram."}}
- {{Segundo mais importante, ex.: "USD 3,400 da Acme Corp estão com 47 dias de atraso, sem resposta desde 12 de março."}}
- {{Terceiro, ex.: "Funil ponderado de USD 128k; duas negociações esfriaram nesta semana."}}

---

## 💰 Caixa e finanças — {{🟢|🟡|🔴}}

- **Saldo de caixa**: {{CCY}} {{BALANCE}} ({{▲|▼|▬}} {{CCY}} {{DELTA}} na semana)
- **Receita do mês até agora**: {{CCY}} {{MTD}} contra {{CCY}} {{PRIOR_MTD}} no mês passado ({{▲|▼|▬}} {{PCT}}%)
- **Recebíveis em aberto**: {{CCY}} {{AR_TOTAL}} em {{N}} faturas abertas

**Contas a receber por idade**
- 0–30 dias: {{CCY}} {{AR_0_30}}
- 31–60 dias: {{CCY}} {{AR_31_60}} {{🟡 se diferente de zero}}
- 61+ dias: {{CCY}} {{AR_61}} {{🔴 se diferente de zero}}

**Vencidas há > 30 dias**
- {{cliente}} — {{CCY}} {{valor}} ({{dias}} dias de atraso)
- {{cliente}} — {{CCY}} {{valor}} ({{dias}} dias)

---

## 📈 Receita e vendas — {{🟢|🟡|🔴}}

- **Repasses de 7 dias**: {{CCY}} {{SETTLEMENTS}} ({{▲|▼|▬}} {{PCT}}% contra os 7 dias anteriores)
- **PayPal**: {{CCY}} {{PAYPAL_TOTAL}} | **Square**: {{CCY}} {{SQUARE_TOTAL}} {{omita se não conectado}}

**Transações incomuns**
- {{valor}} — {{contraparte}} — {{situação: com falha/pendente/grande}}
- {{ou "Nenhuma transação incomum nesta semana."}}

---

## 🔮 Funil — {{🟢|🟡|🔴}}

- **Funil ponderado**: {{CCY}} {{WEIGHTED}} ({{▲|▼|▬}} {{CCY}} {{DELTA}} na semana)
- **Cobertura contra a meta**: {{RATIO}}x a meta mensal {{🟢|🟡|🔴}}
- **Ganhas nesta semana**: {{CCY}} {{CW}} em {{N}} negociações
- **Novas negociações criadas**: {{N}} ({{CCY}} {{TOTAL}})

**Negociações que precisam de atenção**
- {{nome da negociação}} — {{fase}} — {{motivo: esfriou / atrasou / parou}}
- {{ou "Nenhuma negociação apontada nesta semana."}}

---

## 📅 Esta semana

- {{Reunião/prazo — quem é de fora, por que importa}}
- {{Reunião/prazo}}
- {{Reunião/prazo}}
{{3–5 itens no máximo. Omita ruído interno do calendário.}}

---

## ✉️ Lista de atenção

- {{remetente / fonte}} — {{resumo em uma linha do que precisa de atenção}}
- {{remetente / fonte}} — {{resumo}}
{{Ou: "Nenhuma conversa urgente detectada." — inclua isto explicitamente para o dono saber que a checagem rodou.}}

---

## ⚠️ Prioridade nº 1

{{Uma coisa específica para agir hoje. Cite valores, pessoas, prazos.
Não "reveja o fluxo de caixa": diga "A fatura de USD 4,200 da Acme Corp está com 23 dias
de atraso. Ligue hoje para Sarah Chen no 415-555-0192."}}

---

## Apêndice

**Janela**: {{intervalo de datas}}

**Fontes consultadas**: {{lista de conectores que retornaram dados}}

**Fontes indisponíveis**: {{lista com o motivo, ex.: "Gmail — erro de autenticação" ou "Zoho Desk — não conectado"}}

**Limites usados**: {{registre os limites TODO que ainda estão no padrão}}
```

---

## Regras de formatação

1. **Valores**: o código da moeda do negócio e depois o número: `AUD 43k` para milhares, `GBP 1.2m` para milhões. Sem decimais desnecessários, nunca um símbolo sozinho.
2. **Percentuais**: uma decimal para tendências (ex.: "▲ 8.3%"), inteiros no resto.
3. **Datas**: legíveis no texto, na convenção do país do dono ("14 abr" na maioria dos países, "Apr 14" nos EUA — `../../../compartilhado/moeda-e-pais.md`); ISO em metadados ("2026-04-14").
4. **Espaço depois da seta**: `▲ USD 2k`, não `▲USD 2k`.
5. **Tamanho**: mire em uma página. Duas no máximo. Se uma seção inchar, enxugue o texto.
