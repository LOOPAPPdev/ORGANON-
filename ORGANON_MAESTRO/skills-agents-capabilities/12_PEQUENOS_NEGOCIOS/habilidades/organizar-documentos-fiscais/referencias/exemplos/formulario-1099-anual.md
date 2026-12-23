# Exemplo resolvido: Preparação anual dos 1099

**Cenário:** Marcus tem uma agência de marketing digital. Ele pergunta: "Preciso enviar
meus 1099. Você consegue montar uma lista de quem precisa de um?"

---

## Etapa 1: Puxar os pagamentos a prestadores de todas as fontes

**QuickBooks** (1 de jan – 31 de dez de 2024):

| Fornecedor | Total pago | Elegível ao 1099? | EIN/SSN registrado? |
|--------|-----------|----------------|-----------------|
| Jenna Torres (redatora) | USD 8,400 | Sim | Sim |
| Apex Web Solutions | USD 15,200 | Sim | Sim |
| Bob Nguyen | USD 550 | Não | Não |
| FedEx | USD 320 | Não | Não |
| Spark Digital Inc. | USD 6,000 | Sim | Sim |

**PayPal** (pagamentos de bens e serviços enviados, 2024):

| Destinatário | Total enviado | Observações |
|-----------|-----------|-------|
| jenna.torres@email.com | USD 1,200 | Provavelmente o mesmo fornecedor do QuickBooks |
| designbymike@gmail.com | USD 2,100 | Não está no QuickBooks |
| Bob Nguyen | USD 480 | |

**Stripe** (não conectado — pulado)

---

## Etapa 2: Agregar e eliminar duplicatas

Cruzando QuickBooks e PayPal:

| Beneficiário | QuickBooks | PayPal | Total | Observações |
|-------|-----------|--------|-------|-------|
| Jenna Torres | USD 8,400 | USD 1,200 | **USD 9,600** | Mesma pessoa — o e-mail corresponde |
| Apex Web Solutions | USD 15,200 | — | **USD 15,200** | |
| Spark Digital Inc. | USD 6,000 | — | **USD 6,000** | |
| Northwind Design (dono desconhecido) | — | USD 2,100 | **USD 2,100** | Não está no QuickBooks; nome do beneficiário desconhecido |
| Bob Nguyen | USD 550 | USD 480 | **USD 1,030** | Somados > USD 600; sinalizado |
| FedEx | USD 320 | — | USD 320 | Abaixo do limite; mercadorias/frete — isento |

---

## Etapa 3: Aplicar o limite de USD 600 e verificar o W-9

- Jenna Torres: USD 9,600 ✅ → **1099-NEC obrigatório** · W-9 registrado (EIN no QB)
- Apex Web Solutions: USD 15,200 ✅ → **Candidata ao 1099-NEC** · W-9 registrado · Nota: pode ser uma corporação (confirmar)
- Spark Digital Inc.: USD 6,000 ✅ → **Candidata ao 1099-NEC** · W-9 registrado · "Inc." — provavelmente isenta como corporação (confirmar)
- Northwind Design: USD 2,100 ✅ → **1099-NEC obrigatório** · W-9 não registrado — precisa coletar
- Bob Nguyen: USD 1,030 ✅ → **1099-NEC obrigatório** · W-9 não registrado — precisa coletar
- FedEx: USD 320 → abaixo do limite; mercadorias/frete — não obrigatório

---

## Etapa 4: Saída entregue a Marcus

```
## Lista de preparação dos 1099 — 2024
Preparado em 10 de janeiro de 2025 · Para revisão do seu contador · Não é aconselhamento tributário

### Resumo
- Prestadores pagos: 5 candidatos identificados
- Exigem 1099-NEC (≥USD 600 por serviços): 5
- W-9 ausente: 2 — ação necessária antes de 31 de janeiro
- Revisão de isenção de corporação necessária: 2 (Apex, Spark)
- Sobreposição com PayPal: 2 prestadores (Jenna Torres, Northwind Design) — veja a nota abaixo

### Candidatos ao 1099-NEC

| Beneficiário | Total pago | Fonte(s) | Situação do W-9 | Observações |
|-------|-----------|-----------|------------|-------|
| Jenna Torres | USD 9,600 | QB + PayPal | ✅ EIN registrado | O PayPal também pagou USD 1,200 — confirmar o tratamento do 1099-K |
| Apex Web Solutions | USD 15,200 | QuickBooks | ✅ EIN registrado | "Solutions" — pode ser corporação; confirmar a isenção com o contador |
| Spark Digital Inc. | USD 6,000 | QuickBooks | ✅ EIN registrado | "Inc." — provavelmente isenta; confirmar com o contador |
| Northwind Design | USD 2,100 | Só PayPal | ⚠️ W-9 ausente | Nome completo desconhecido — obter antes de declarar |
| Bob Nguyen | USD 1,030 | QB + PayPal | ⚠️ W-9 ausente | Soma de QB (USD 550) + PayPal (USD 480) = USD 1,030 |

### Lista de ação de W-9 ausentes
Estes prestadores precisam fornecer um W-9 antes que você possa declarar:

1. **Northwind Design** — recebeu USD 2,100 por PayPal. Obtenha o nome jurídico completo e o W-9.
   Formulário W-9 do IRS: https://www.irs.gov/pub/irs-pdf/fw9.pdf
2. **Bob Nguyen** — recebeu USD 1,030 (QB + PayPal). W-9 não registrado em nenhuma das fontes.

### Nota sobre processadores de pagamento (PayPal)
Jenna Torres e Northwind Design receberam pagamentos por PayPal. O PayPal emite o próprio
1099-K a prestadores que recebem ≥USD 600 em pagamentos de bens e serviços. Seu contador
deve confirmar se você ainda precisa emitir um 1099-NEC para estes dois ou se
o 1099-K do PayPal cobre a obrigação de declarar.

### Próximos passos para seu contador
- [ ] Coletar o W-9 da Northwind Design (primeiro é preciso o nome jurídico completo)
- [ ] Coletar o W-9 de Bob Nguyen
- [ ] Confirmar a isenção de corporação da Apex Web Solutions
- [ ] Confirmar a isenção de corporação da Spark Digital Inc.
- [ ] Confirmar o tratamento da sobreposição do 1099-K de Jenna Torres e Northwind Design (PayPal)
- [ ] Declarar os 1099-NEC até 31 de janeiro de 2025
- [ ] Enviar ao IRS o formulário de remessa 1096 até 31 de janeiro de 2025
```
