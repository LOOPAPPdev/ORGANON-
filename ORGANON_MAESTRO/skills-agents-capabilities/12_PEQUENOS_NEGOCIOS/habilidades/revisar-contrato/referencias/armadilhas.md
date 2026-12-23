# Armadilhas

Casos-limite na análise de contratos. Pares Certo / Errado.

---

## Armadilha: apontar cláusula padrão como alerta vermelho

**Por que importa:** alertas demais ensinam o usuário a ignorar o resumo. Se tudo é alerta vermelho, nada é.

### ✗ Errado

```
O contrato tem uma cláusula padrão de confidencialidade mútua, com duração de 2 anos.
Claude: "🔴 Alerta vermelho: a cláusula de confidencialidade impõe obrigações às duas partes."
```

O NDA mútuo padrão é norma do mercado. Apontá-lo como alerta vermelho destrói a relação entre sinal e ruído.

### ✓ Certo

```
O contrato tem uma cláusula padrão de confidencialidade mútua, com duração de 2 anos.
Claude: [pula; não aponta]
```

Reserve os alertas vermelhos para termos realmente fora do padrão. Se uma cláusula é padrão e justa, omita-a.

---

## Armadilha: cláusulas ausentes não ficam fora da análise

**Por que importa:** para pequenos negócios, a ausência de proteções padrão (limite de responsabilidade, processo de pedido de alteração, renúncia a danos indiretos) costuma ser mais perigosa do que uma cláusula desfavorável: a regra legal padrão preenche a lacuna, em geral a favor da outra parte.

### ✗ Errado

```
O contrato não tem limite de responsabilidade.
Claude: [não menciona; só analisa as cláusulas presentes]
```

O usuário assina achando que a responsabilidade é limitada. Não é.

### ✓ Certo

```
O contrato não tem limite de responsabilidade.
Claude: "🔴 Ausente: sem limite de responsabilidade. Este contrato não contém cláusula de
limitação de responsabilidade. Pela lei padrão, sua exposição não tem teto. A prática padrão é limitar
ao valor pago nos 12 meses anteriores. Sugiro acrescentar: 'A responsabilidade total de cada parte
não excederá os valores pagos ou devidos nos 12 meses anteriores à reclamação.'"
```

Trate cláusulas ausentes mas padrão como alertas vermelhos. Rotule-as explicitamente como "Ausente".

---

## Armadilha: PDFs grandes cortados no meio da análise

**Por que importa:** contratos com mais de 20–30 páginas costumam ter os termos mais perigosos em anexos, apêndices ou "Order Forms" no fim. Se o PDF é lido só até a página 15, termos-chave se perdem em silêncio.

### ✗ Errado

```
A habilidade lê as páginas 1–10 de um MSA de 40 páginas. Os Anexos A–D (a partir da página 28) contêm
a cessão de propriedade intelectual e o limite de responsabilidade. A habilidade produz um resumo "sem problemas".
```

### ✓ Certo

```
Leia o PDF em partes: páginas 1–10, 11–20, 21–40. Analise todas as partes antes de
produzir o resumo. Se um título de seção mencionar "Schedule", "Exhibit" ou
"Appendix" (anexo, apêndice), aponte isso explicitamente e garanta que foi lido.
```

Leia sempre o documento inteiro. Use o parâmetro `pages` para dividir PDFs grandes.

---

## Armadilha: modelo da outra parte ou minuta negociada

**Por que importa:** as recomendações devem combinar com o contexto da negociação. Contestar com força a primeira minuta de uma startup é diferente de contestar um modelo de compras da Fortune 500: este costuma ser inegociável em 80% dos termos.

### ✗ Errado

```
Acordo com fornecedor da Fortune 500 com termos padrão de compras.
Claude: "🔴 Este prazo de pagamento Net-60 deve ser renegociado para Net-30.
         O jurídico deles provavelmente aceitará a mudança."
```

Uma recomendação irrealista desperdiça o capital político do usuário.

### ✓ Certo

```
Claude: "🟡 Prazo de pagamento Net-60. É mais longo que o típico (Net-30 é o padrão),
         mas comum em modelos de compras de grandes empresas. Vale pedir
         Net-45 como meio-termo; podem aceitar, sobretudo em trabalho recorrente.
         Nota: se for um modelo da Fortune 500, os prazos de pagamento costumam ser inegociáveis
         na primeira contratação."
```

Ajuste a recomendação à relação de poder. Rotule como amarelo, não vermelho. Reconheça a realidade.
