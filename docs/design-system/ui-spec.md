# ORGANON — especificação de interface (GRID-1)

**Origem (fato):** adendo do dono em 2026-12-22. **Medidas:** `packages/design-system` (77 tokens GRID-1 `aprovado` pelo dono em 2026-12-22). **Componentes:** `@organon/ui`. **Catálogo vivo:** `/design-system`.
Complementa [`app-shell.md`](app-shell.md).

```text
 token  →  primitiva  →  padrão  →  tela
 --grid-*   Grid, Col     Table,      hub, dashboard,
 --space-*  Card          Palette…    projetos…
```

## Parte A · Matemática

### Grid
| Breakpoint | Colunas | Gutter | Margem | Largura máx. |
|---|---|---|---|---|
| `xl` ≥ 1280 | 12 | 24 | 32 | 1440, centralizado |
| `lg` 1024–1279 | 12 | 20 | 24 | fluida |
| `md` 768–1023 | 8 | 16 | 20 | fluida |
| `sm` < 768 | 4 | 12 | 16 | fluida |

```text
span      desktop (12)   tablet (8)   celular (4)
3  KPI        3              4            2
4  resumo     4              4            4
6  painel     6              4            4
8  gráfico    8              8            4
12 tabela    12              8            4
```

### Proporções em 1440
```text
+--------+----------------------------+----------+     +--+---------+-------------------------+
| 260    | 880                        | 300      |     |56| 360     | 1024                    |
| ≈ 20 % | ≈ 58 %                     | ≈ 22 %   |     |4%| 26 %    | 70 %                    |
+--------+----------------------------+----------+     +--+---------+-------------------------+
 sidebar   canvas                       inspector       rail  lista   detalhe (MasterDetail)
```
Leitura e chat: máx. 960 (`--grid-read-w`). Texto corrido: 70 caracteres (`Measure`).

### Espaço, raio e tipo
| Espaço | 4 | 8 | 12 | 16 | 20 | 24 | 32 |
|---|---|---|---|---|---|---|---|
| Token | `space-1` | `2` | `3` | `4` | `5` | `6` | `8` |

| Raio | 16 | 12 | 8 | 6 |
|---|---|---|---|---|
| Uso | modal, sheet | card, painel | botão, campo, item da sidebar | tooltip, tag |

Raio interno = raio externo − padding.

| Papel | Medida | Utilitária |
|---|---|---|
| H1 · H2 · H3 | 24/600 · 18/600 · 14/600 | `text-page` · `text-title` · `text-cta` |
| Corpo · rótulo · legenda | 14/400 · 13/500 · 12/400 | `text-body` · `text-label` · `text-caption` |

| Densidade | Linha | Padding do card | Gap |
|---|---|---|---|
| Confortável | 48 | 20 | 24 |
| Compacta (`data-density="compact"`) | 36 | 16 | 16 |

**Desvios (premissas do agente, para confirmar):** no toque, o corpo sobe para 16 e o controle para 44 (evita o zoom do iOS e respeita a HIG); a landing mantém os títulos grandes; botões seguem em pílula.

### Diagramas
```text
        +-------------------+
        |   raiz (cinza)    |
        +-------------------+
                 ↓
   +-----------+   +-----------+
   | módulo    |   | módulo    |     brancos, borda 1, à esquerda
   +-----------+   +-----------+
                 ↓
        +===================+
        |  base · forte     |     borda 1,5, centralizada
        +===================+
```
Plano, sem sombra, gradiente ou cor saturada. Componente: `Diagram`.

## Parte B · As 30 seções

**Estado:** ✅ em uso no app e testado · ◐ parcial, com o limite escrito na linha.

| # | Seção | Requisito | Implementação | Estado |
|---|---|---|---|---|
| 1 | Cores e superfícies | Telas MUST usar tokens semânticos | `semantic.json`; `ds:gate` barra hex | ✅ |
| 2 | Temas e contraste | WHEN o sistema pede mais contraste, THEN bordas e textos MUST reforçar | claro, escuro, sistema; `prefers-contrast` | ✅ |
| 3 | Carregar, vazio, erro | Todo erro recuperável MUST ter "Tentar novamente" | `Skeleton`, `EmptyState`, `ErrorState` com nova tentativa, `useToast` nas atividades | ✅ |
| 4 | Formulários | Rótulo MUST ficar visível; o erro MUST dizer como corrigir | `Input validate`: confere ao sair do campo; após o erro, a cada tecla | ✅ criar projeto |
| 5 | Prevenir erro e desfazer | Botão destrutivo MUST ter verbo específico; desfazer SHOULD durar 5–8 s | "Desfazer" 7 s em status, lote e filtros salvos; projeto exige digitar o identificador | ✅ |
| 6 | Tabelas densas | Número à direita, tabular; cabeçalho fixo; ordenação | `Table`: largura por arraste ou ←/→, 25 linhas por página, ordenação | ✅ paginação no lugar de virtualização (decisão do agente: mantém Ctrl+F e leitor de tela) |
| 7 | Microcopy | Frase curta, verbo no botão, sem culpar a pessoa | textos em pt-BR | ✅ |
| 8 | Iconografia | 16/20/24; ícone sozinho MUST ter nome | `SemanticIcon`, `Icons.md` | ✅ |
| 9 | Camadas | Só a escala de tokens: nav 10 · dropdown 20 · sheet 30 · modal 40 · toast 50 · tooltip 60 | `--z-*` | ✅ |
| 10 | Idiomas | Texto SHOULD crescer 40 % sem quebrar; data e número por `Intl` | `lib/format` concentra o idioma; e2e amplia os textos em 40 % | ◐ só pt-BR; dicionário quando houver um segundo idioma |
| 11 | Estado lembrado | Painéis, tema e densidade MUST voltar iguais | `useStoredState`; `Table storageKey`; última seção do projeto | ✅ |
| 12 | Busca global | ⌘/Ctrl + K; espera 250 ms; destaque; recentes | `CommandPalette` + `/shell-index`, que filtra por permissão no servidor | ✅ áreas, projetos, atividades e ações |
| 13 | Teclado e foco | Tudo MUST funcionar sem mouse; foco visível | ⌘B, ⌘I, ⌘K, Esc, setas; anel de foco | ✅ |
| 14 | Primeiros passos | Dica SHOULD surgir no contexto e poder ser pulada | `GettingStarted` no hub; some antes da pintura se dispensado | ✅ |
| 15 | Velocidade percebida | Resposta SHOULD surgir em < 100 ms; sem salto de layout | `NavProgress`; e2e falha com CLS > 0,1 ou LCP > 2,5 s | ✅ medido em rede local |
| 16 | Gráficos | Cor MUST NOT ser o único sinal; MUST ter texto alternativo | `Charts`, rampa `--viz-*` | ✅ |
| 17 | Permissões | Recurso sem acesso SHOULD aparecer com o motivo | `LockedAction` em atividade e docs; servidor nega sempre | ✅ |
| 18 | Avisos | Persistente no contexto; urgente no topo | `Banner`, `Toast`, central de avisos (alertas + histórico da visita) | ✅ só dentro do app: sem e-mail nem push |
| 19 | Ações em lote | Caixa mestre MUST ter estado misto | Atividades: exportar e mudar status. DONE e VERIFIED ficam fora | ✅ |
| 20 | Reordenar | Arraste MUST ter alternativa por botão | Ordem das colunas de atividades | ✅ |
| 21 | Estado na URL | Filtro e item SHOULD abrir pelo link | projeto, área e sinalização na URL | ✅ |
| 22 | Rascunho e saída | WHEN há mudança não salva, THEN sair MUST pedir confirmação | `FormDraft`: evidência, publicação e questionário. Fica na aba (`sessionStorage`); sair apaga | ✅ |
| 23 | Sem rede | WHEN a rede cai, THEN o app MUST avisar | `OfflineBanner` + `OfflineGate`: segura o envio e oferece "Enviar agora" na volta | ✅ sem fila automática, por segurança |
| 24 | Imprimir e exportar | Impressão MUST esconder o shell | CSV e impressão (PDF pelo navegador) em atividades e evidências | ✅ |
| 25 | Ajuda no contexto | MUST abrir por toque e teclado | `HelpTip` em alerta e evidência | ✅ |
| 26 | Sessão expirada | Entrar de novo SHOULD manter o trabalho | `SessionGuard`: diálogo de senha sobre o trabalho; `/auth/session` | ✅ |
| 27 | Estados de interação | default, hover, active, foco, selecionado, desativado, carregando | primitivas | ✅ |
| 28 | Envio de arquivo | MUST validar tipo e tamanho antes de enviar | `FileDrop` com miniatura; lê `.md`/`.txt` para o formulário de publicação | ✅ a gravação no Drive segue com confirmação da pessoa |
| 29 | Filtros | Ativos em chips; "Limpar todos"; contagem | Chips, contagem, URL e filtros salvos em atividades | ✅ |
| 30 | Governança | SemVer; token só vira `aprovado` por pessoa | testes, `ds:gate`, `guard`, e2e com axe | ✅ |

### Matriz de teste
| Camada | O que prova | Comando |
|---|---|---|
| Tokens | semente do SOT + trocas declaradas, contraste AA | `pnpm --filter @organon/design-system test` |
| Componentes | comportamento, teclado, axe | `pnpm --filter @organon/ui test` |
| Rotas | shell, busca, densidade | `pnpm --filter web test` |
| Navegador | axe, estouro lateral, 390 · 1024 · 1440; `flows.spec.ts`: busca, lote, sessão, rede, rascunho, CLS/LCP, texto +40 % | `pnpm e2e` |

**Não testado:** Safari e VoiceOver em aparelho real.

### Versões
Remover ou renomear token/prop = **major** · token ou componente novo = **minor** · ajuste de valor sem quebra = **patch**.
