/** Page typologies found in the real routes. Each one has a live recipe in `06 Layouts & Templates`. */

export const PATTERNS = {
  navegacao: 'Navegação', busca: 'Busca', filtros: 'Filtros', tabelas: 'Tabelas', formularios: 'Formulários', notificacoes: 'Notificações',
  modais: 'Modais', feedback: 'Feedback', vazio: 'Estado vazio', carregamento: 'Carregamento', erros: 'Erros', agentes: 'Agentes e evidências',
} as const;
export type PatternId = keyof typeof PATTERNS;

/** When to use each pattern and the rules a new screen MUST follow. */
export const PATTERN_NOTES: Record<PatternId, { when: string; rules: readonly string[] }> = {
  navegacao: { when: 'Levar a pessoa a outro lugar ou a outra parte do mesmo assunto.', rules: ['A área global fica no AppShell. A rota não cria menu próprio.', 'Trocar de página usa link. Trocar de painel usa Tabs.', 'A tela interna mostra a trilha no PageHeader.'] },
  busca: { when: 'Achar uma área, um projeto ou um registro.', rules: ['Busca no app inteiro: CommandPalette (⌘/Ctrl+K).', 'Busca dentro da lista: Input acima da Table, com o termo na URL.', 'Sem resultado: diga isso e ofereça limpar a busca.'] },
  filtros: { when: 'Reduzir uma lista por critério.', rules: ['Todo filtro ativo aparece como chip na FilterBar.', 'A URL guarda o filtro, para compartilhar e voltar.', 'A contagem muda junto e é anunciada.'] },
  tabelas: { when: 'Comparar registros e agir sobre eles.', rules: ['A legenda é obrigatória.', 'Estado usa StatusPill, com texto.', 'Mais de 25 linhas: use pageSize.'] },
  formularios: { when: 'Criar, editar ou enviar dados.', rules: ['Rótulo sempre visível. Placeholder não substitui rótulo.', 'O erro aparece no campo, ao sair dele, e diz como corrigir.', 'Uma ação primária, com verbo específico.'] },
  notificacoes: { when: 'Dizer que algo aconteceu.', rules: ['Confirmação curta: toast.', 'Informação que precisa ficar: Banner.', 'Ação reversível: toast com "Desfazer".'] },
  modais: { when: 'Uma decisão ou tarefa curta que pausa a tela.', rules: ['Exclusão pede ConfirmDialog, e quem confirma é uma pessoa.', 'Esc fecha e o foco volta ao botão de origem.', 'Tarefa longa vira página.'] },
  feedback: { when: 'Mostrar o estado do trabalho e das permissões.', rules: ['Formulário longo mostra SaveStatus.', 'Ação sem permissão usa LockedAction, com o motivo.', 'Termo técnico leva HelpTip.'] },
  vazio: { when: 'Não há dados para mostrar.', rules: ['Diga por que está vazio.', 'Ofereça uma ação, se houver.', 'Vazio não é erro: não use tom de falha.'] },
  carregamento: { when: 'O conteúdo ainda não chegou.', rules: ['Use Skeleton com a forma do conteúdo final.', 'Marque a região com aria-busy.', 'Botão que envia usa loading e não muda de largura.'] },
  erros: { when: 'Algo falhou.', rules: ['Diga o que falhou e o que fazer.', 'Falha de uma parte não derruba a tela inteira.', 'Sempre há uma saída: tentar de novo ou voltar.'] },
  agentes: { when: 'Um agente produz conteúdo que uma pessoa vai usar.', rules: ['Toda saída traz EvidenceTag.', 'O agente nunca marca como concluído ou verificado.', 'Escrita externa espera a aprovação de uma pessoa.'] },
};

export const TEMPLATES = {
  home: { name: 'Home (Hub)', when: 'Ponto de partida depois do login: destinos agrupados por área.', skeleton: 'PageHeader → GettingStarted → Grid de Card' },
  landing: { name: 'Landing Page', when: 'Uma mensagem e uma conversão, para quem ainda não entrou.', skeleton: 'Section + SectionHeader → provas → FAQ → formulário' },
  dashboard: { name: 'Dashboard', when: 'Ler a situação e decidir o próximo passo.', skeleton: 'PageHeader → KPIs → gráfico → cards por área' },
  workspace: { name: 'Workspace de agentes', when: 'Agentes executam um fluxo e a pessoa acompanha e decide.', skeleton: 'WorkspaceHeader → TechniqueHeader → RegionGrid + aside → WorkspaceFooter' },
  list: { name: 'Listagem', when: 'Encontrar, comparar e agir sobre registros.', skeleton: 'PageHeader → FilterBar → Table → BulkActionBar' },
  detail: { name: 'Detalhamento', when: 'Entender um registro e agir sobre ele.', skeleton: 'PageHeader com trilha → 8 colunas de conteúdo + 4 de ações' },
  form: { name: 'Formulário', when: 'Criar ou editar com validação.', skeleton: 'PageHeader + SaveStatus → Card com Field → ação primária' },
  auth: { name: 'Autenticação', when: 'Entrar, sair e recuperar a sessão.', skeleton: 'Container estreito → Card → Input → Button' },
  settings: { name: 'Configurações', when: 'Ajustar integrações, acessos e preferências.', skeleton: 'PageHeader → painéis por assunto → tabela' },
  canvas: { name: 'Canvas', when: 'Explorar um modelo com biblioteca e inspector.', skeleton: 'Barra de contexto → 3 colunas em tela cheia' },
  docs: { name: 'Catálogo', when: 'Documentar o próprio sistema.', skeleton: 'Header → seções por assunto' },
  error: { name: 'Erro e não encontrado', when: 'A rota falhou ou não existe.', skeleton: 'ErrorState com saída' },
} as const satisfies Record<string, { name: string; when: string; skeleton: string }>;
export type TemplateId = keyof typeof TEMPLATES;
