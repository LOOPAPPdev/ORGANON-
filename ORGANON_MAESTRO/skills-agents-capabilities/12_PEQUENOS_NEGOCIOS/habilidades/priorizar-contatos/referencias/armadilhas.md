# Armadilhas — priorizar-contatos

---

## Armadilha: o gatilho simples "funil" roda a pontuação completa quando o usuário só quer uma checagem

**Por que importa:** "funil" sozinho é ambíguo: o dono pode querer totais por fase, não uma lista de ligações pontuada.

### ✗ Errado
```
Usuário: "como está meu funil?"
Claude: [roda a pontuação completa, retorna lista em ordem com 12 contatos]
```

### ✓ Certo
```
Usuário: "como está meu funil?"
Claude: "Um panorama rápido do funil (fases + valor total) ou uma lista de
         ligações priorizada para hoje?"
```

---

## Armadilha: dados antigos de engajamento inflam as pontuações

**Por que importa:** `hs_email_open` é cumulativo: aberturas de uma campanha de um ano atrás fazem um contato frio parecer quente.

### ✗ Errado
```
O contato tem 20 aberturas (todas há 11 meses). Pontua 25/25 em engajamento.
Aparece em 1º. O dono liga; o contato nem se lembra da marca.
```

### ✓ Certo
```
Limite os sinais de engajamento a 30 dias. Se todos tiverem mais de 30 dias,
pontuação de engajamento = 0 e o ponto de conversa registra:
"Os sinais de engajamento são antigos (último: [data]); aborde como contato frio."
```

---

## Armadilha: clientes aparecem na lista de contatos

**Por que importa:** ligar para um `Customer` ou `Evangelist` como se fosse um possível cliente é constrangedor.

### ✗ Errado
```
Filtro de ciclo de vida não aplicado → um cliente atual aparece em 2º na lista.
```

### ✓ Certo
```
Filtre com rigor: só lifecyclestage = Lead ou MQL.
Se um contato estiver sem fase de ciclo de vida, inclua com um aviso:
"⚠ Fase do ciclo de vida não definida; confirme que é um contato novo antes de ligar."
```

---

## Armadilha: propor horários que conflitam com eventos existentes

**Por que importa:** propor um horário em que o dono já está ocupado desgasta a confiança na hora.

### ✗ Errado
```
O Claude propõe "terça, 2–2:30 PM" sem conferir o Calendar.
O dono já tem uma ligação com cliente nesse horário.
```

### ✓ Certo
```
Busque o Calendar dos próximos dois dias úteis antes de propor qualquer horário.
Proponha só janelas sem eventos existentes, com folga de ±15 minutos.
Se não houver janela livre, diga isso e ofereça olhar mais adiante.
```
