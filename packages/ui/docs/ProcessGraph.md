# ProcessGraph

**Fonte:** `src/components/ProcessGraph.tsx`

Grafo de processo com um só modelo de dados: `nodes[{ id, label, x, y, type }]` e `edges[{ from, to }]`.

## Variantes
`type`: `task` (tarefa) · `ai` (assistência) · `human` (validação). `size`: `node` · `chip`. Aresta `back` = retorno (tracejada).

## Props
`nodes` · `edges` · `label` · `selectedId` · `onSelect` · `duration` · `easing`

## Estados
estático · animando (troca de `nodes`) · nó selecionado (borda em gradiente) · `dim` · `hidden`

## Acessibilidade
Com `onSelect`, cada nó é um `button` com `aria-pressed`. As relações têm lista textual equivalente. Movimento reduzido = troca imediata.

## Do
Mantenha o mesmo `id` entre estados. Defina a altura no pai. Use coordenadas próprias para o mobile vertical.

## Don't
Não passe de 22 caracteres por rótulo. Não indique o tipo só pela cor.
