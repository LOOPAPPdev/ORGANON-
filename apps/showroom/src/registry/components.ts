/**
 * Governance notes for every component exported by @organon/ui (one entry per component).
 * Props, variants, dependencies, routes and stories are NOT written here: they are derived from code.
 * `pnpm showroom:check` fails if an exported component is missing here or has no story.
 */
export type ComponentGroup =
  | 'Ações' | 'Conteúdo' | 'Dados' | 'Feedback' | 'Formulários' | 'Gráficos' | 'Layout' | 'Marca e ícones' | 'Navegação' | 'Overlay' | 'Workspace de agentes';

export interface ComponentNote {
  group: ComponentGroup;
  /** O que resolve, em uma frase. */
  purpose: string;
  use: string;
  avoid: string;
  /** Teclado, papel e leitor de tela. */
  a11y: string;
  /** Arquivo em packages/ui/docs, quando existe. */
  doc?: string;
}

const n = (group: ComponentGroup, purpose: string, use: string, avoid: string, a11y: string, doc?: string): ComponentNote => ({ group, purpose, use, avoid, a11y, doc });

export const COMPONENTS: Record<string, ComponentNote> = {
  // Ações
  Button: n('Ações', 'Dispara uma ação ou leva a um destino.', 'Uma única `primary` por seção; verbo específico no rótulo.', 'Duas primárias lado a lado ou rótulo genérico ("OK").', 'Botão ou link nativo (`href`). Enter e Espaço acionam; `loading` anuncia `aria-busy`.'),
  Spinner: n('Ações', 'Mostra que algo está em andamento.', 'Dentro de botão ou ao lado de um texto de estado.', 'Tela inteira carregando: use `Skeleton`.', 'Decorativo (`aria-hidden`): o texto ao lado comunica o estado.'),
  ScrollHint: n('Ações', 'Convida a rolar até a próxima seção.', 'Abertura de landing page.', 'Telas de trabalho.', 'Link nativo para uma âncora.'),
  // Conteúdo
  Heading: n('Conteúdo', 'Título com nível semântico separado do tamanho visual.', '`size="page"` no H1 da tela; `h3` na seção; `h4` no card.', 'Pular níveis ou escolher o nível pelo tamanho.', 'Gera `h1`–`h4`; a ordem dos níveis é a estrutura para leitores de tela.'),
  Text: n('Conteúdo', 'Parágrafo com tipografia do token e limite de linhas.', '`limit` para textos com tamanho previsto.', 'Texto legal ou comercial com corte por reticências.', 'Quando corta, o texto completo fica em `title`.'),
  Card: n('Conteúdo', 'Contêiner plano que agrupa um assunto.', '`pad="density"` nas telas de trabalho; `interactive` quando o card inteiro é link.', 'Card dentro de card.', 'Sem papel próprio: o link ou título interno dá o nome.'),
  GradientBorderCard: n('Conteúdo', 'Destaque único com borda na rampa de ação.', 'Uma vez por página de divulgação.', 'Telas de trabalho ou listas.', 'Sem papel próprio.'),
  Chip: n('Conteúdo', 'Rótulo curto de categoria ou contexto.', 'Etiqueta, filtro lido, nome de área.', 'Estado de processo: use `StatusPill`.', 'Texto simples; não recebe foco.'),
  Avatar: n('Conteúdo', 'Iniciais de uma pessoa ou agente.', 'Ao lado do nome.', 'Sozinho, sem o nome por perto.', 'Decorativo (`aria-hidden`).'),
  AvatarStack: n('Conteúdo', 'Resumo de um grupo de pessoas ou agentes.', 'Até 5 iniciais e o excedente em "+N".', 'Lista em que cada pessoa importa.', 'Decorativo: escreva a contagem em texto.'),
  Accordion: n('Conteúdo', 'Perguntas e respostas ou módulos que abrem um por vez.', 'FAQ, ementa, detalhe opcional.', 'Esconder informação obrigatória.', 'Botão com `aria-expanded`; painel `role=region`. Enter/Espaço alternam.'),
  ListRow: n('Conteúdo', 'Linha clicável com ícone, título e descrição.', 'Listas curtas de destinos.', 'Dados comparáveis: use `Table`.', 'A linha inteira é um link nativo.'),
  Marquee: n('Conteúdo', 'Faixa de itens em movimento contínuo.', 'Prova social em landing.', 'Telas de trabalho ou conteúdo essencial.', 'Pausa em hover e foco; fica estático com movimento reduzido.'),
  Reveal: n('Conteúdo', 'Entrada suave ao aparecer na tela.', 'Blocos de landing.', 'Telas de trabalho, onde atrasa a leitura.', 'Com movimento reduzido vira um fade curto.'),
  InlineGlyph: n('Conteúdo', 'Selo gráfico no meio de um título.', 'Título de abertura.', 'Botões e textos corridos.', 'Decorativo (`aria-hidden`).'),
  // Dados
  Table: n('Dados', 'Lista de registros comparáveis, com ordenação, seleção e páginas.', '`caption` sempre; `empty` com `EmptyState`; `storageKey` para lembrar a visão.', 'Usar para montar layout.', 'Tabela nativa com `aria-sort`; divisor de coluna por ←/→; recebe foco quando rola para o lado.', 'Table'),
  FilterBar: n('Dados', 'Mostra os filtros ativos e a contagem de resultados.', 'Acima de `Table`, com o filtro também na URL.', 'Filtro ativo sem chip visível.', 'Contagem em `role=status`; cada chip diz "Remover filtro…".'),
  BulkActionBar: n('Dados', 'Ações para os itens selecionados.', 'Junto da `selection` de `Table`.', 'Ação destrutiva sem `ConfirmDialog`.', 'Região nomeada; a contagem é anunciada.'),
  ReorderList: n('Dados', 'Muda a ordem por arraste ou por botões.', 'Ordem de colunas, prioridades.', 'Listas longas (acima de ~20 itens).', 'Os botões "Mover" são a alternativa ao arraste (WCAG 2.5.7); a nova posição é anunciada.'),
  Diagram: n('Dados', 'Estrutura em camadas, monocromática.', 'Arquitetura e hierarquia simples.', 'Dados numéricos: use os gráficos.', '`figure` nomeada com listas aninhadas.'),
  // Feedback
  StatusPill: n('Feedback', 'Estado de uma atividade por forma, ícone e texto.', 'Tabelas, cards e regiões do workspace.', 'Categoria sem estado: use `Chip`.', 'O texto do estado está sempre presente.'),
  EvidenceTag: n('Feedback', 'Origem de um dado: extraído, inferido, simulado ou validado.', 'Toda saída de agente que a pessoa vai usar.', 'Mostrar dado de agente sem a origem.', 'Marca, borda, ícone e texto; nunca só cor.'),
  Skeleton: n('Feedback', 'Reserva o espaço do conteúdo que está carregando.', 'Mesma forma do conteúdo final.', 'Esperas curtas dentro de botão: use `loading`.', 'Decorativo; marque o contêiner com `aria-busy`.'),
  EmptyState: n('Feedback', 'Explica por que não há conteúdo e o que fazer.', 'No lugar de tabela ou gráfico vazio; uma ação.', 'Erro de carregamento: use `ErrorState`.', 'Título `h3`; ícone decorativo.', 'EmptyState'),
  ErrorState: n('Feedback', 'Diz o que falhou e oferece nova tentativa.', 'Falha recuperável, sempre com `onRetry`.', 'Erro de um campo: use `Field`/`Input`.', '`role=alert` anuncia ao aparecer.', 'ErrorState'),
  Banner: n('Feedback', 'Aviso persistente no contexto ou no topo.', '`global` só para o que afeta a tela toda.', 'Confirmação rápida: use o toast.', '`status`, ou `alert` no tom de perigo.'),
  OfflineBanner: n('Feedback', 'Avisa que a rede caiu.', 'Uma vez, no layout global.', 'Repetir em cada tela.', 'A região `status` já está no DOM, então a queda é anunciada.'),
  SaveStatus: n('Feedback', 'Mostra se o trabalho está salvo.', 'Perto do título do formulário.', 'Trocar por toast a cada tecla.', '`role=status`.'),
  Toast: n('Feedback', 'Confirma uma ação, com desfazer opcional.', 'Via `useToast()`; "Desfazer" fica 7 s.', 'Informação que a pessoa precisa reler: use `Banner`.', 'Região `aria-live`; falhas são assertivas.', 'Toast'),
  ToastProvider: n('Feedback', 'Fornece `useToast()` e a região de avisos.', 'Uma vez, na raiz do app.', 'Aninhar provedores.', 'Duas regiões: `polite` e `assertive`.', 'Toast'),
  LockedAction: n('Feedback', 'Mostra uma ação sem permissão e o motivo.', 'Quando a pessoa precisa saber que a ação existe.', 'Esconder a ação sem explicar.', '`aria-disabled` com o motivo em `aria-describedby`.'),
  HelpTip: n('Feedback', 'Explica um termo ou fórmula.', 'Ao lado do termo.', 'Instrução obrigatória.', 'Abre por clique, toque ou teclado; Esc fecha.'),
  GettingStarted: n('Feedback', 'Primeiros passos com progresso.', 'Hub, até a pessoa concluir ou pular.', 'Tour que bloqueia a tela.', 'Seção nomeada; passo feito é dito em texto.'),
  // Formulários
  Input: n('Formulários', 'Campo de uma linha com rótulo, ajuda e erro.', '`validate` confere ao sair do campo.', 'Placeholder no lugar do rótulo.', '`label` ligado; erro em `aria-describedby`.'),
  Field: n('Formulários', 'Liga rótulo, ajuda e erro a qualquer controle.', 'Com `Select`, `Textarea` ou controle próprio.', 'Envolver `Input`, que já traz rótulo.', 'Injeta `id`, `aria-describedby` e `aria-invalid`.', 'Field'),
  Select: n('Formulários', 'Escolha única em uma lista.', 'Cinco ou mais opções, dentro de `Field`.', 'Duas a quatro opções: use `SegmentedControl`.', 'Select nativo do sistema.', 'Field'),
  Textarea: n('Formulários', 'Texto de várias linhas.', 'Dentro de `Field`.', 'Resposta curta: use `Input`.', 'Controle nativo.', 'Field'),
  Switch: n('Formulários', 'Liga ou desliga com efeito imediato.', 'Preferências e configurações.', 'Aceite em formulário com envio.', '`role=switch` com `aria-checked` e texto de estado.', 'Field'),
  FileDrop: n('Formulários', 'Recebe arquivos por arraste ou botão.', '`accept` e `maxBytes` coerentes com o servidor.', 'Enviar sem validar tipo e tamanho.', 'O botão é a via de teclado; erros em `role=alert`.'),
  // Gráficos
  BarsViz: n('Gráficos', 'Compara valores entre categorias.', 'Até ~7 itens ordenados.', 'Evolução no tempo: use `LinesViz`.', '`figure` nomeada; valores escritos.', 'Charts'),
  LinesViz: n('Gráficos', 'Mostra evolução no tempo.', 'Até 3 séries, com rótulo direto.', 'Categorias sem ordem.', 'Nome acessível em `label`; ofereça `VizTable`.', 'Charts'),
  ListViz: n('Gráficos', 'Lista itens extraídos, com a origem.', 'Saída textual de agente.', 'Comparar números.', 'Lista nativa nomeada.', 'Charts'),
  MatrixViz: n('Gráficos', 'Mostra intensidade em linhas × colunas.', 'Poucas linhas e escala curta.', 'Valores exatos: use `Table`.', 'Tabela nativa.', 'Charts'),
  NetworkViz: n('Gráficos', 'Mostra relações entre elementos.', 'Até ~7 nós; polaridade escrita.', 'Hierarquia simples: use `Diagram`.', 'Imagem nomeada; ofereça `VizTable`.', 'Charts'),
  Iceberg: n('Gráficos', 'Separa eventos, padrões, estruturas e modelos mentais.', 'Análise sistêmica.', 'Qualquer outra hierarquia.', 'Adapta o desenho à largura; rótulos em texto.', 'Charts'),
  RegionViz: n('Gráficos', 'Escolhe o gráfico certo a partir da `spec`.', 'Regiões do workspace.', 'Quando o tipo já é conhecido.', 'Repassa `label` ao gráfico.', 'Charts'),
  VizTable: n('Gráficos', 'Versão em tabela de qualquer gráfico.', 'Alternativa textual do gráfico.', 'Tabela principal: use `Table`.', 'Tabela nativa com `caption`.', 'Charts'),
  BrushProvider: n('Gráficos', 'Liga o destaque entre gráfico e documento.', 'Um por workspace.', 'Gráfico isolado.', 'O destaque também responde ao foco.', 'Charts'),
  // Layout
  AppShell: n('Layout', 'Estrutura global: barra, sidebar, canvas, inspector e tab bar.', 'Uma vez, em `app-layout`.', 'Recriar cabeçalho ou menu em uma rota.', 'Landmarks nativos, link de pular; ⌘/Ctrl+B e +I alternam painéis.', 'AppShell'),
  MobileShell: n('Layout', 'Shell móvel de 390×844 com drawer e barra inferior.', 'Fluxos só de celular.', 'Telas web responsivas: use `AppShell`.', 'Drawer modal com foco preso.', 'MobileShell'),
  MobileNavItem: n('Layout', 'Item do drawer ou da barra móvel.', 'Dentro de `MobileShell`.', 'Navegação web.', '`aria-current="page"` no item ativo.', 'MobileShell'),
  Grid: n('Layout', 'Grade de 12, 8 ou 4 colunas do canvas.', 'Com `Col` em telas de trabalho.', 'Colunas escritas à mão.', 'Aceita `role=list` quando os itens são uma lista.'),
  Col: n('Layout', 'Vão de colunas da grade.', '3 KPI · 4 resumo · 6 painel · 8 gráfico · 12 tabela.', 'Vãos fora da escala.', '`as="li"` mantém a semântica de lista.'),
  MasterDetail: n('Layout', 'Lista à esquerda e detalhe à direita.', 'Quando a pessoa alterna entre itens.', 'Detalhe com URL e muito conteúdo.', 'Empilha abaixo de 1024.'),
  Measure: n('Layout', 'Limita a linha de leitura a 70 caracteres.', 'Texto corrido.', 'Tabelas e grades.', 'Ajuda a leitura (WCAG 1.4.8).'),
  Container: n('Layout', 'Centraliza o conteúdo com margem lateral.', 'Páginas fora do `AppShell`.', 'Dentro do canvas, que já tem margem.', 'Sem papel próprio.'),
  Section: n('Layout', 'Faixa vertical de uma página de divulgação.', 'Com `SectionHeader` e `labelledBy`.', 'Telas de trabalho.', '`section` nomeada por `labelledBy`.'),
  SectionHeader: n('Layout', 'Título e apoio de uma `Section`.', '`split` quando o apoio é longo.', 'Topo de tela de trabalho: use `PageHeader`.', '`h2` com `id` para o `labelledBy`.'),
  PageHeader: n('Layout', 'Topo de cada tela: trilha, título, apoio e ações.', 'Uma vez por tela, com no máximo uma primária.', 'Mais de um H1 na tela.', '`header` com `h1`.', 'PageHeader'),
  // Marca e ícones
  Logo: n('Marca e ícones', 'Wordmark ÓRGANON em quatro alturas.', 'Toolbar, login, rodapé e capa.', 'Escrever o nome com outra fonte.', '`role=img`; `label=""` quando o nome já está no link.', 'Logo'),
  SemanticIcon: n('Marca e ícones', 'Ícone escolhido pelo significado, não pelo desenho.', 'Chave `grupo.significado`.', 'Importar outro ícone para o mesmo significado.', '`role=img` ou `decorative`.', 'Icons'),
  Illustration: n('Marca e ícones', 'Ilustração temática para cards e infográficos.', 'Conteúdo de política pública e capas.', 'Botões, tabelas e navegação.', 'Texto alternativo do manifesto, ou `decorative`.', 'Illustration'),
  IconTile: n('Marca e ícones', 'Ícone dentro de um quadro colorido.', 'Listas e cards de recurso.', 'Ação clicável.', 'Decorativo (`aria-hidden`).'),
  // Navegação
  Tabs: n('Navegação', 'Alterna painéis do mesmo assunto.', 'Duas a quatro abas curtas.', 'Trocar de página: use links.', '`tablist` ou `radiogroup`; ←/→, Home e End.', 'Tabs'),
  TabPanel: n('Navegação', 'Painel de aba fora do `Tabs`.', 'Quando o conteúdo é controlado pela tela.', 'Sem o mesmo `idBase` das abas.', '`tabpanel` ligado à aba.', 'Tabs'),
  SegmentedControl: n('Navegação', 'Escolhe entre poucas visões.', 'Duas a quatro opções curtas. Troca de visão: `TabPanel` de mesmo `idBase`. Escolha de valor: `kind="choice"`.', 'Cinco ou mais opções: use `Select`.', '`tablist`; ←/→, Home e End.'),
  CommandPalette: n('Navegação', 'Busca global e navegação por teclado.', 'Uma vez, no layout global.', 'Busca dentro de uma lista: use filtro.', '`combobox` + `listbox`; ⌘/Ctrl+K abre, Esc fecha.'),
  // Overlay
  Dialog: n('Overlay', 'Pausa a tela para uma tarefa curta.', 'Decisão ou formulário de poucos campos.', 'Fluxo longo: use uma página.', 'Modal com foco preso; Esc fecha e devolve o foco.'),
  ConfirmDialog: n('Overlay', 'Confirma uma ação irreversível.', 'Verbo específico; `typeToConfirm` em exclusões.', 'Ação que pode ser desfeita: use toast com "Desfazer".', 'Foco inicial fora da ação destrutiva.'),
  BottomSheet: n('Overlay', 'Painel inferior para ações no celular.', 'Abaixo de 768, com ação no rodapé.', 'Desktop: use `Dialog`.', 'Modal; a alça muda a altura por ↑/↓.', 'BottomSheet'),
  Tooltip: n('Overlay', 'Descreve um botão ou link.', 'Dica curta e dispensável.', 'Conteúdo com ação ou informação essencial.', 'Abre em hover e foco; Esc fecha.', 'Tooltip'),
  // Workspace de agentes
  WorkspaceHeader: n('Workspace de agentes', 'Topo do workspace: caso, fases e progresso.', 'Telas em que agentes executam um fluxo.', 'Telas comuns: use `PageHeader`.', '`progressbar` com valor.', 'Workspace'),
  PipelineStepper: n('Workspace de agentes', 'Mostra as fases e quais estão liberadas.', 'Dentro de `WorkspaceHeader`.', 'Passos de formulário curto.', '`aria-current="step"`; fase bloqueada diz o motivo.', 'Workspace'),
  TechniqueHeader: n('Workspace de agentes', 'Diz a técnica, o agente e a etapa em foco.', 'Acima da `RegionGrid`.', 'Título de página.', 'Lista de definições nomeada.', 'Workspace'),
  RegionGrid: n('Workspace de agentes', 'Seis regiões com o trabalho dos agentes.', 'Uma fase por vez; `focus` no celular.', 'Dashboard de indicadores: use `Grid`.', 'Um grupo, foco único e setas em 2D.', 'Workspace'),
  Region: n('Workspace de agentes', 'Uma atividade de agente e o seu resultado.', 'Sempre dentro de `RegionGrid`.', 'Card genérico.', 'Estado em texto; "Ver como tabela" troca o gráfico.', 'Workspace'),
  RegionChips: n('Workspace de agentes', 'Troca de região no celular.', 'Com `RegionGrid layout="focus"`.', 'Acima de 768.', '`tablist` com o estado em texto.', 'Workspace'),
  WorkspaceFooter: n('Workspace de agentes', 'Controla a execução: avançar, voltar, automático.', 'Uma ação primária por vez.', 'Rodapé institucional.', 'Botões nativos; o estado é texto.', 'Workspace'),
};
