# Table

**Fonte:** `src/components/Table.tsx`

Tabela de dados (atividades, histórico, tokens). Contêiner com raio de painel e divisórias hairline.

## Variantes
`comfortable` (padrão) · `compact` (`density`)

## Props
`columns: TableColumn<T>[]` (`id`, `header`, `cell?`, `sortValue?`, `align?`, `className?`, `rowHeader?`) · `rows` · `rowKey` · `caption` (obrigatório) · `sort`/`defaultSort`/`onSortChange` · `onRowClick` · `selectedKey` · `loading` · `empty` · `density`

## Estados
default · hover de linha (com `onRowClick`) · selecionada (`action-soft` + `aria-selected`) · ordenada (ícone ↑/↓ + texto sr-only) · loading (skeleton + `aria-busy`) · vazia (`empty`)

## Acessibilidade
`<caption>` sempre presente (sr-only por padrão). Coluna ordenável = botão no `<th>` com `aria-sort`; alvo ≥ `--hit-min`. `rowHeader` gera `<th scope=row>`. Quando rola para o lado, o contêiner vira região com nome e foco.

## Do
Use `EmptyState` em `empty`. Com `onSortChange` (ordenação no servidor) a tabela não reordena localmente.

## Don't
Não use para layout. Não indique ordenação só por cor.
