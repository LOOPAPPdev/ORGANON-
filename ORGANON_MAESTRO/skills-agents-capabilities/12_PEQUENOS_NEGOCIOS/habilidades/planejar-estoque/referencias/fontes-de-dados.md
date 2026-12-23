# Fontes de dados

De onde vêm vendas e estoque e o que precisa estar nos dados antes que qualquer conta mereça confiança.

---

## Campos exigidos

Tudo adiante depende destes. O que faltar é perguntado uma vez e lembrado.

| Campo | Necessário para | Se faltar |
|---|---|---|
| SKU ou ID do item | Tudo | Não dá para seguir com esse item |
| Nome do item | O relatório ser legível | Use o SKU e diga que falta o nome |
| Unidades vendidas, por data | Velocidade | Sem velocidade, sem data de ruptura. Sinalize o item |
| Estoque em mãos | Dias de cobertura | Sinalize; a velocidade sozinha não diz quando acaba |
| Data da contagem | Exatidão de tudo | Pergunte. Uma contagem velha é o erro silencioso mais comum aqui |
| Custo unitário | Valores em dinheiro na lista de compras | Relate só unidades nesse item e diga por quê |
| Preço unitário | Contexto de dinheiro em excesso e margem | Opcional, útil |
| Fornecedor | Redação do pedido de compra | Agrupe como "fornecedor desconhecido" e pergunte |
| Prazo de entrega | Se ainda dá tempo de pedir | Pergunte uma vez por fornecedor e lembre |
| Unidades pedidas | Não pedir em dobro | Pergunte. Este vale a insistência: causa excesso de compra de verdade |
| Tamanho da embalagem / quantidade mínima | Quantidades realistas | Arredonde para unidades inteiras e anote que não foi aplicado |

---

## Shopify

A fonte preferida. Puxe:

- Pedidos com itens no período analisado, pelo menos 90 dias, 400 dias se a sazonalidade estiver no escopo
- Níveis de estoque por variante por local (`get-inventory-levels` recebe um `productId` por chamada; percorra os produtos de que a execução precisa — `../../../compartilhado/formatos-de-chamada.md`)
- Registros de produto e variante para custo, preço e fornecedor

Fique de olho em:

- **Estoque em vários locais.** Some os locais só se o dono vende de um estoque único. Caso contrário, as rupturas são por local e um total as esconde.
- **Variantes.** A velocidade pertence ao nível da variante. Uma camisa que vende bem no M e nunca no XG parece saudável no nível do produto.
- **Pedidos cancelados e reembolsados.** Exclua-os das unidades vendidas.
- **Conjuntos e kits.** A venda de um conjunto consome o estoque dos componentes. Se a loja usa conjuntos, pergunte como os componentes são controlados antes de confiar nos números.

## Square

A mesma forma, nomes diferentes. As vendas vêm das transações; o estoque, das contagens de estoque do catálogo de itens. O controle de estoque do Square muitas vezes está ligado só em parte: verifique que itens de fato têm contagem antes de tratar um zero como zero.

## NetSuite

O caminho do ERP para os maiores. Os registros de item trazem custo, fornecedor preferido, prazo de entrega e pontos de reposição já definidos por alguém. **Use os pontos de reposição existentes como contexto, não como verdade**: com frequência estão anos desatualizados, e apontar onde o número calculado diverge do salvo é útil de verdade.

---

## O caminho em CSV

Um modo de primeira classe com suporte completo. Dois arquivos ou um.

**Arquivo de histórico de vendas**, uma linha por venda ou por item-dia:

```
sku, date, units_sold
```

**Arquivo de estoque:**

```
sku, name, on_hand, unit_cost, vendor, lead_time_days, on_order
```

Aceite quaisquer nomes de coluna que saíram do sistema dele e faça a correspondência. Devolva a correspondência no relato para que o dono pegue um palpite errado antes que ele vire um pedido de compra.

**Pergunte a data da contagem de estoque.** Quase nunca está no arquivo, e é a diferença entre uma data de ruptura certa e uma com duas semanas de atraso.

---

## Verificações de qualidade dos dados antes de qualquer conta

Rode estas e relate o que acharem:

1. **Estoque negativo.** Real na maioria dos sistemas, e significa que a contagem está errada. Sinalize.
2. **Itens com vendas e sem registro de estoque**, ou com estoque e sem registro de vendas.
3. **SKUs duplicados** com nomes diferentes.
4. **Uma janela de histórico menor do que 28 dias**: diga isso; a velocidade de 28 dias não será confiável.
5. **Trechos de venda zero** que coincidem com estoque zero. São rupturas, não demanda. Veja `velocidade-e-reposicao.md`.

---

## Exemplo resolvido

A Okonkwo Mechanical guarda peças comuns nas caminhonetes e na oficina. Sem Shopify: Ray exportou dois CSVs do portal do distribuidor e contou a prateleira da oficina em um sábado.

- 84 SKUs, 120 dias de histórico de uso
- Contagem de estoque de 15 de mar, confirmada com Ray
- Prazos de entrega ausentes em todos; Ray deu dois por fornecedor: Ferguson 3 dias, Watsco 10 dias
- 6 SKUs tinham uso, mas nenhuma linha de estoque: peças levadas direto para os trabalhos, nunca postas em prateleira. Excluídos e relatados
- 2 contagens negativas sinalizadas, ambas de compressores, ambas recontadas
