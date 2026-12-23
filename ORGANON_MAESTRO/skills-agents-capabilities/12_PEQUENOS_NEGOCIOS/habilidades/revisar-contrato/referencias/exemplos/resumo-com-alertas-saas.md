# Exemplo: resumo com alertas de um contrato de fornecedor SaaS

Um exemplo resolvido da saída de revisar-contrato. Contrato: uma assinatura SaaS de um fornecedor de software de médio porte.

---

## Entrada

> "Revise este contrato SaaS antes de eu assinar. Somos uma consultoria de 12 pessoas."

Contrato: SaaS Subscription Agreement de 18 páginas, modelo do fornecedor, lei aplicável: Califórnia.

---

## Saída

### 📋 Resumo do contrato

Assinatura SaaS de 12 meses, com renovação automática anual. O fornecedor oferece software de gestão de projetos. Você paga USD 2,400/ano, cobrados mensalmente. O fornecedor hospeda os dados; os dados são seus, mas você concede ao fornecedor uma licença ampla para usá-los em "melhoria do produto". Você pode rescindir com aviso de 30 dias, mas deve os valores até o fim do prazo do contrato.

---

### 🔴 Alertas vermelhos (contestar antes de assinar)

**1. Responsabilidade sem limite**

> *"IN NO EVENT SHALL VENDOR'S LIABILITY EXCEED THE AMOUNTS ACTUALLY PAID BY CUSTOMER IN THE THREE (3) MONTHS PRECEDING THE CLAIM."*

**Problema:** três meses de pagamento = USD 600. Se um vazamento no fornecedor expuser os dados dos seus clientes, sua recuperação fica limitada a USD 600, seja qual for o dano real. Para uma consultoria que trata informações de clientes, isso é inadequado.

**Peça:** limite de 12 meses de valores pagos (USD 2,400), ou um piso fixo de USD 50,000 para incidentes de segurança de dados. Redação sugerida:

> *"Vendor's total liability shall not exceed the greater of (a) fees paid in the twelve (12) months preceding the claim or (b) USD 50,000 for claims arising from data security incidents."*

---

**2. Renovação automática com janela de recusa de 60 dias**

> *"This Agreement shall automatically renew for successive one-year terms unless either party provides written notice of non-renewal no less than sixty (60) days prior to the end of the then-current term."*

**Problema:** você tem uma janela de 60 dias para recusar. Se perdê-la, fica preso por mais um ano. Com um contrato de USD 2,400/ano, é fácil deixar passar.

**Peça:** reduzir para 30 dias, ou acrescentar a obrigação de o fornecedor enviar um lembrete. Como alternativa, marque agora no calendário o prazo de recusa (2027-04-01 se assinar em 1º de maio de 2026).

---

### 🟡 Alertas amarelos (negociar se possível)

**3. Licença ampla de dados**

> *"Customer grants Vendor a non-exclusive, worldwide license to use, process, and analyze Customer Data to improve Vendor's products and services."*

**Preocupação:** o fornecedor pode usar seus dados, inclusive os de projetos de clientes, para treinar o produto dele. Isso pode conflitar com suas obrigações de confidencialidade com clientes.

**Peça:** restringir a uso agregado e anonimizado. Redação sugerida:

> *"...limited to aggregated, de-identified data and expressly excluding any Customer Data that identifies Customer's clients or projects."*

---

**4. Sem prazo para corrigir antes da rescisão por justa causa**

> *"Vendor may terminate this Agreement immediately upon Customer's material breach."*

**Preocupação:** o fornecedor pode cortar o acesso na hora por qualquer "material breach" (violação material), sem chance de corrigir. Não há definição de "material". Você pode perder o acesso aos dados no meio de um projeto.

**Peça:** prazo de 15 dias para corrigir. Sugestão: *"...upon written notice and Customer's failure to cure such breach within fifteen (15) days."*

---

### 🟢 Termos-chave a registrar

- **Pagamento:** mensal, com cobrança automática. Mantenha o cartão de crédito válido, ou o serviço é suspenso na hora.
- **Portabilidade de dados:** você pode exportar seus dados a qualquer momento e por 30 dias após a rescisão. Planeje a exportação antes de cancelar.
- **Lei aplicável:** Califórnia. Qualquer disputa vai aos tribunais do condado de Santa Clara.
- **SLA de disponibilidade:** 99.5% ao mês. Créditos concedidos na conta, não em dinheiro.

---

### 💡 Roteiro de negociação

| Alerta | Pedido | Como apresentar |
|------|-----|---------|
| Limite de responsabilidade | Subir para 12 meses (USD 2,400) ou USD 50K em incidentes de segurança | "Tratamos dados de clientes; o limite de responsabilidade precisa refletir o risco real" |
| Janela da renovação automática | Reduzir para 30 dias | "60 dias é apertado para uma equipe pequena; 30 é mais comum" |
| Licença de dados | Restringir a anonimizados/agregados | "Nossos contratos com clientes restringem como compartilhamos os dados dos projetos deles" |
| Correção antes da rescisão | Acrescentar prazo de 15 dias | "Precisamos de uma chance de corrigir problemas antes de o acesso ser cortado" |

---

*Isto não é aconselhamento jurídico. Para decisões vinculantes, consulte um advogado.*

---

## DOCX com marcações

Um DOCX com estas mudanças sugeridas marcadas no formato de controle de alterações foi exportado para: `contract-review-redline-2026-05-01.docx`
