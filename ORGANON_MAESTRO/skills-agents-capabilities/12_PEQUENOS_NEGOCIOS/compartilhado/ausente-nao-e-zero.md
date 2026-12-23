# Ausente não é zero

A forma mais comum de estas habilidades produzirem uma resposta errada com total segurança.

Todos os defeitos abaixo aparecem com conectores reais, não com dados de
teste, e o motivo é estrutural: **dados de teste são completos por
construção, e dados reais são cheios de buracos.** Um buraco parece boa notícia, a menos que
a habilidade seja avisada do contrário.

---

## Como acontece

Um campo volta vazio, zerado, cortado ou sem acompanhamento. A habilidade lê isso como
um fato sobre o negócio, e não como um fato sobre os dados. A resposta que
sai é limpa, segura e errada na direção que esconde o
problema. Essa é a pior direção, porque nada parece precisar de
conferência.

| O que os dados fizeram | O que a habilidade concluiu | O que era verdade |
|---|---|---|
| Relatório de contas por idade cortado nos 10 maiores | Recebíveis somam USD 25,907 | USD 37,055, e faltava a única dívida de 91 dias |
| Resumo do resultado omitiu as despesas | Zero despesas, 100% de margem bruta | USD 984,591 de despesas nas linhas abaixo |
| Data da resposta estava no futuro | Contato mais quente do funil | Registro corrompido, nenhum contato recente |
| Negociação sem data de atividade | A negociação é recente, o funil está limpo | Ninguém jamais tocou nela |
| Busca de marcador por ID não retornou nada | Nenhum contato na caixa de entrada | 201 consultas reais nesse marcador |
| Controle de estoque desligado em uma variante | Produto que ninguém compra, nunca repor | Café mais vendido do catálogo |
| Quatro folhas antigas não processadas | Uma folha a vencer | Quatro períodos em que ninguém recebeu |
| Campo de receita retornou `0.0` | A empresa não fatura nada | O provedor de dados não tem esse número |
| Saldo do processador `available: 0` | Não há dinheiro neste processador | USD 3,071 pendentes, caindo em dois dias |

Nove casos, nove conectores diferentes, um só erro.

---

## A regra

**Antes de relatar qualquer número, pergunte o que o deixaria assim se o
negócio estivesse bem, e o que o deixaria assim se os dados estivessem
quebrados. Se não for possível distinguir os dois, diga isso em vez de escolher um.**

Na prática, na ordem em que mais causa problemas:

1. **Uma chamada limitada ou paginada descreve só a própria fatia, nunca o todo.**
   Os totais vêm de uma fonte sem limite (uma linha do balanço, uma contagem completa)
   ou são rotulados como parciais. Nunca apresente um resumo dos N maiores como total da contabilidade.

2. **Um objeto de resumo é uma conveniência, não uma fonte.** Quando a resposta oferece
   um resumo e as linhas de onde ele foi calculado, some as linhas. Vários
   conectores entregam resumos que contradizem as próprias linhas.

3. **Zero e ausente são fatos diferentes, e a maioria das APIs confunde os dois.** Uma
   receita de `0.0`, uma data vazia, uma contagem `null`: decida qual leitura é plausível.
   Uma empresa sem receita é rara; um provedor de dados sem o número é comum.
   Quando zero não for plausível, leia como desconhecido e diga que é desconhecido.

4. **Vazio não é recente.** Um registro sem data de atividade nunca foi tocado,
   o que é o pior caso, e não o mais saudável. Comparações de data
   excluem campos vazios em silêncio, então os registros com mais problemas somem da própria lista
   criada para encontrá-los. Coloque o ausente acima da data mais antiga e dê a ele outro nome.

5. **Uma data posterior a hoje está corrompida.** A pontuação por recência a lê como o máximo
   de recente, então registros ruins sobem ao topo. Compare toda data com hoje
   antes de pontuar e trate qualquer data no futuro como vazia.

6. **Um resultado vazio e uma consulta que falhou parecem idênticos.** Confira de outra forma antes de
   relatar que não há nada: se a busca por marcador retorna zero, mas o marcador informa
   mensagens, a consulta está errada, não a caixa de e-mail. "Sem resultados" é uma afirmação sobre
   o negócio e merece o mesmo exame que qualquer outra.

7. **Uma contagem que discorda de outra é um achado, não um erro de arredondamento.**
   Quando dois endpoints descrevem a mesma coisa e diferem em uma ordem de
   grandeza, um deles mede outra coisa. Diga qual você usou e
   por quê, em vez de escolher em silêncio.

---

## Como dizer bem

O dono não precisa do mecanismo. Precisa saber em quais números confiar.

> *"Sua contabilidade mostra USD 37,055 a receber de 20 clientes. Uma conta, Pearl Street
> Bistro, está 91 dias atrasada, em USD 467: é a única dívida realmente antiga."*

E não "os recebíveis são USD 25,907", que era verdade para a fatia e falso para o
negócio.

> *"O relatório de estoque do Shopify mostra bem menos unidades vendidas do que o de vendas,
> então o controle parece desligado na maioria das variantes. Usei os números de vendas para a
> velocidade e os de estoque só para a quantidade disponível."*

Uma frase, e o dono sabe exatamente quanto confiar no número.

Quando algo realmente não puder ser determinado, diga isso e pare. **Uma lacuna nomeada
é útil. Um zero fabricado é pior que o silêncio**, porque o dono age com base
nele, e estes resultados são encaminhados a bancos, conselhos e contadores.

---

## Casos específicos de conectores

O detalhe fica junto do conector a que pertence:

- `armadilhas-de-relatorios-quickbooks.md` — objetos de resumo que contradizem as próprias linhas
- `armadilhas-do-gmail.md` — buscas por marcador, ruído de máquinas e credenciais
