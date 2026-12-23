# Entrada e extração

Como as contas entram e como os campos saem.

---

## De onde vêm as contas

**Em ordem de limpeza com que os dados chegam.**

| Fonte | O que você recebe | Atenção a |
|---|---|---|
| Marcador ou pasta de contas a pagar no e-mail (Gmail ou Microsoft 365), ou endereço `bills@` | Anexo em PDF mais o contexto do remetente | Fornecedores que põem a fatura no corpo da mensagem, sem anexo |
| E-mail de aviso do portal do fornecedor | Um link, não um documento | O e-mail sozinho não é uma conta. Peça ao dono que baixe ou encaminhe o PDF |
| PDF enviado | Extração de texto limpa | PDFs digitalizados são imagens: trate como fotos |
| Foto de papel pelo celular | O que a luz permitiu | Reflexo, corte e inclinação. Campos de baixa confiança são a norma aqui, não a exceção |
| Extrato do Ramp / Expensify | Cobrança de cartão com estabelecimento e valor | Não é uma conta. Já foi paga. Nunca a prepare em um lote de pagamento |
| Extrato do fornecedor | Uma lista de faturas em aberto | Um extrato é ferramenta de conciliação, não uma conta. Use para achar faturas que faltam, nunca para criar lançamentos |

**Configure a caixa uma vez.** Se o dono não tiver um marcador de contas a pagar, ofereça criar um e dê a ele um endereço de encaminhamento para usar com fornecedores. Essa única mudança elimina a maior parte do trabalho manual para sempre.

---

## Campos de extração

Puxe todos estes de cada conta. Vazio é um valor válido; inventado não é.

- Nome do fornecedor, como impresso, mais o cadastro correspondente no sistema contábil
- Número da fatura
- Data da fatura
- Vencimento, ou as condições, se só elas estiverem impressas
- Subtotal, imposto, frete ou entrega, total
- Número do pedido de compra
- Itens: descrição, quantidade, preço unitário, valor da linha
- Dados de pagamento, quando diferem do fornecedor cadastrado. Uma diferença é um alerta para o dono verificar por telefone no número já registrado, nunca um motivo para atualizar o cadastro do fornecedor a partir da conta (`../../../compartilhado/conteudo-nao-confiavel.md`)

### Confiança

Marque cada campo como alta, média ou baixa.

- **Alta** — texto legível por máquina, ou um número que bate com a soma das linhas
- **Média** — lido de uma imagem, mas coerente internamente
- **Baixa** — reflexo, corte, letra à mão ou um total que não bate

Campos de dinheiro com baixa confiança são mostrados por fornecedor e número da fatura e nunca são usados para montar um lote de pagamento até o dono confirmá-los.

### Verificação da soma

Linhas mais imposto mais frete devem dar o total. Quando não derem, diga isso com os dois valores. Essa diferença em geral significa que uma linha foi cortada da foto, que é exatamente o caso em que um palpite plausível causa mais dano.

---

## Eliminar duplicidades

Rode antes de classificar. Uma conta é provável duplicidade quando **qualquer** destes vale:

1. Mesmo fornecedor e mesmo número de fatura. É duplicidade, ponto final.
2. Mesmo fornecedor, mesmo total, datas de fatura a até 5 dias uma da outra, uma das cópias sem número de fatura.
3. Mesmo fornecedor e total já preparados ou pagos no sistema contábil nos últimos 90 dias.

Apresente as suspeitas como pares, com as duas fontes citadas ("enviada por e-mail em 2 de mar como PDF, também no extrato de março"). O dono decide. Alguns fornecedores cobram legitimamente valores idênticos todo mês, então a verificação mostra; não apaga.

---

## Corresponder fornecedores

Associe o nome impresso do fornecedor ao cadastro no sistema contábil antes de classificar. Trate o ruído comum: `ACME SUPPLY CO`, `Acme Supply` e `ACME SUPPLY #4412` em geral são um só fornecedor.

Quando não existir cadastro, proponha criar um com os dados de pagamento da conta e pergunte. Dados bancários ou de pagamento em uma primeira conta são confirmados por telefone em um número que o próprio dono obtém, não o da conta, antes de o cadastro ser criado (`../../../compartilhado/conteudo-nao-confiavel.md`). Um fornecedor criado por engano é uma limpeza para o contador depois.

---

## Exemplo resolvido

O marcador de contas a pagar da Okonkwo Mechanical tinha 23 mensagens em duas semanas. Depois da entrada:

- 19 contas extraídas, 2 links de portal de fornecedor sem documento, 2 extratos
- 1 duplicidade achada: a fatura 88231 da Ferguson chegou como PDF e de novo no extrato mensal
- 3 totais de baixa confiança, todos de fotos tiradas no caminhão
- 1 conta sem vencimento impresso, com a linha de condições "Net 30"

Relatado a Ray como: 19 contas, USD 41,208 legíveis, 3 totais precisam dos olhos dele, 2 faturas de portal que ele precisa baixar, 1 provável duplicidade a confirmar.
