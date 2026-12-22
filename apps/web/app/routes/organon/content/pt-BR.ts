/** Todo o texto da landing ORGANON (briefing §4). Nenhum texto comercial fora deste arquivo. */

/**
 * Dados da empresa que faltam (briefing §10). Com `null`, a página omite o item: nunca publica um marcador
 * nem um link quebrado. Preencher aqui antes de abrir a rota ao público.
 */
export const company: Record<'email' | 'address' | 'cnpj' | 'privacyUrl' | 'termsUrl', string | null> = {
  email: null,
  address: null,
  cnpj: null,
  privacyUrl: null,
  termsUrl: null,
};

export const brand = { name: 'ORGANON', line: 'Corporate AI Literacy' } as const;

export const nav = {
  links: [
    { id: 'encontros', label: 'Encontros' },
    { id: 'processo', label: 'Processo' },
    { id: 'diagnostico', label: 'Diagnóstico' },
    { id: 'acompanhamento', label: 'Acompanhamento' },
    { id: 'escopo', label: 'Escopo' },
    { id: 'perguntas', label: 'Perguntas' },
  ],
  cta: 'Solicitar diagnóstico',
} as const;

export const hero = {
  eyebrow: 'Corporate AI Literacy',
  title: 'IA aplicada ao processo que sua equipe já executa.',
  /** O mesmo título em 2 linhas (glifo no fim de cada uma). */
  titleParts: ['IA aplicada ao processo', 'que sua equipe já executa.'],
  text: 'Um diagnóstico, três encontros presenciais de 3 horas e 90 dias de acompanhamento técnico, sobre um processo real da sua empresa.',
  cta: 'Solicitar diagnóstico gratuito',
  support: 'Online. Sem compromisso de contratação.',
  facts: ['9 horas presenciais', 'Até 3 profissionais', 'Até 6 visitas técnicas'],
  loose: ['E-mail', 'Planilha', 'Busca', 'Cópia', 'Revisão', 'Reenvio'],
  flow: ['Entrada', 'Assistência de IA', 'Validação humana', 'Resultado'],
} as const;

/**
 * Rótulos de página de curso (pedido de 2026-12-22: "a landing não parece página de curso").
 * Só rótulos: os valores repetem o briefing. Não estavam no texto original.
 */
export const course = {
  overview: 'Visão geral',
  facts: [
    { label: 'Duração', value: hero.facts[0] },
    { label: 'Participantes', value: hero.facts[1] },
    { label: 'Acompanhamento', value: hero.facts[2] },
    { label: 'Diagnóstico', value: hero.support },
  ],
} as const;

export const processCopy = {
  title: 'Primeiro, o trabalho. Depois, a ferramenta.',
  text: 'Mapeamos como o processo funciona, onde ele para e onde há retrabalho. A IA entra nas tarefas em que o diagnóstico indicar uso viável.',
  modes: { atual: 'Processo atual', proposto: 'Processo proposto' },
  nodes: {
    atual: ['Recebimento', 'Busca manual', 'Produção', 'Revisão'],
    proposto: ['Entrada estruturada', 'Assistência de IA', 'Validação humana', 'Resultado revisado'],
  },
  labels: { today: 'Hoje', bottleneck: 'Gargalo', ai: 'Apoio da IA', human: 'Validação humana' },
  steps: [
    { today: 'Pedidos chegam por vários canais.', bottleneck: 'Dados incompletos.', ai: 'Organizar campos e apontar lacunas.', human: 'Conferir o pedido.' },
    { today: 'A pessoa procura documentos.', bottleneck: 'Busca repetida.', ai: 'Consultar documentos autorizados.', human: 'Confirmar a fonte.' },
    { today: 'O texto é feito do zero.', bottleneck: 'Formato irregular.', ai: 'Gerar rascunho com instruções fixas.', human: 'Editar o rascunho.' },
    { today: 'A revisão ocorre no fim.', bottleneck: 'Erros voltam ao início.', ai: 'Verificar critérios definidos.', human: 'Aprovar ou devolver.' },
  ],
  cta: 'Ver como funciona o diagnóstico',
} as const;

export const diagnosis = {
  title: 'Comece por uma conversa sobre um processo.',
  text: 'Na sessão online gratuita, avaliamos o processo prioritário, as necessidades da equipe, as restrições técnicas e o potencial de aplicação.',
  cards: [
    { title: 'Processo', text: 'Atividades, relações e dependências.' },
    { title: 'Gargalos', text: 'Onde há espera, retrabalho ou restrição.' },
    { title: 'Oportunidades', text: 'Tarefas em que a IA pode apoiar.' },
  ],
  more: {
    q: 'Como analisamos',
    a: 'Usamos pensamento sistêmico para ler relações e interdependências, e modelagem para representar fluxos e variáveis.',
  },
  cta: 'Solicitar diagnóstico gratuito',
} as const;

export const criteria = {
  title: 'Cada função pede um tipo de preparo.',
  text: 'Quem analisa documentos, administra dados ou atende clientes usa a IA de formas diferentes e responde por riscos diferentes.',
  cards: [
    { title: 'A pessoa', text: 'Função, conhecimento técnico, responsabilidades e rotina.' },
    { title: 'O processo', text: 'Informações, ferramentas, dependências e objetivos.' },
    { title: 'Riscos e afetados', text: 'Dados usados, consequências, autonomia e revisão.' },
  ],
  more: {
    q: 'Referência regulatória',
    a: 'O Artigo 4 do Regulamento (UE) 2024/1689, alterado pelo Regulamento (UE) 2026/1744, exige de fornecedores e implantadores de IA medidas para apoiar a literacia de quem opera os sistemas. A aplicação a cada empresa depende de análise jurídica. O programa não certifica conformidade.',
  },
} as const;

export const meetings = {
  title: 'Compreender. Construir. Assumir.',
  text: 'Nove horas presenciais sobre um processo real, com até três profissionais da mesma área administrativa.',
  labels: { outcome: 'Ao final, a equipe saberá:', topics: 'Temas', delivery: 'Entrega:' },
  days: [
    {
      id: 'dia-1', tag: 'Dia 1 · 3 h', title: 'Compreender',
      outcome: 'descrever o processo atual, apontar limitações e riscos da IA e definir critérios de uso.',
      topics: ['Fundamentos', 'Segurança', 'Governança', 'Processo atual'],
      delivery: 'processo atual validado.',
    },
    {
      id: 'dia-2', tag: 'Dia 2 · 3 h', title: 'Construir',
      outcome: 'escrever instruções, organizar um Project no Claude e configurar Skills e agentes previstos no escopo.',
      topics: ['Contexto', 'Documentos autorizados', 'Conectores viáveis', 'Processo proposto'],
      delivery: 'ambiente de trabalho configurado.',
    },
    {
      id: 'dia-3', tag: 'Dia 3 · 3 h', title: 'Assumir',
      outcome: 'testar o fluxo, auditar resultados e manter a documentação.',
      topics: ['Testes', 'Revisão humana', 'Qualidade', 'Transferência'],
      delivery: 'protocolo de operação e responsável interno preparado.',
    },
  ],
} as const;

export const workspace = {
  title: 'O que se aprende fica configurado.',
  text: 'Instruções, Skills e critérios de revisão passam a fazer parte do ambiente que sua equipe usa no processo escolhido.',
  cards: [
    { title: 'Instruções', text: 'O que o Claude deve considerar e em que formato responder.' },
    { title: 'Skills e comandos', text: 'Procedimentos reutilizáveis para tarefas recorrentes.' },
    { title: 'Agentes e conectores', text: 'Configurados quando previstos e tecnicamente viáveis.' },
    { title: 'Revisão humana', text: 'Ninguém usa o resultado antes da conferência.' },
  ],
  mock: { projects: 'Projects', panel: ['Instruções', 'Skills', 'Auditoria'], approve: 'Aprovar', reject: 'Devolver' },
} as const;

export const followUp = {
  title: '90 dias com a operação em uso.',
  text: 'Até seis visitas técnicas quinzenais, de até duas horas cada, para revisar o uso e ajustar o que for necessário.',
  phases: [
    { tag: 'Fase 1 (visitas 1–2)', visits: [1, 2], title: 'Validar.', text: 'Revisar o uso e os primeiros resultados.' },
    { tag: 'Fase 2 (visitas 3–4)', visits: [3, 4], title: 'Ajustar.', text: 'Corrigir instruções, protocolos e critérios.' },
    { tag: 'Fase 3 (visitas 5–6)', visits: [5, 6], title: 'Consolidar.', text: 'Documentar a evolução e apoiar a autonomia.' },
  ],
} as const;

export const deliverables = {
  title: 'O que fica com sua empresa.',
  cards: [
    { title: 'Processo documentado', text: 'Versão atual e versão proposta.' },
    { title: 'Ambiente de trabalho', text: 'Projects, instruções e agentes previstos.' },
    { title: 'Protocolos', text: 'Critérios de qualidade, revisão e auditoria.' },
    { title: 'Guia da equipe', text: 'Conteúdo dos encontros, modelos e instruções.' },
  ],
} as const;

export const scope = {
  title: 'O que está incluído. E o que não está.',
  included: {
    title: 'Incluído',
    items: [
      'Diagnóstico online inicial, sem custo',
      'Documentação dos processos atual e proposto, já no programa contratado',
      '3 encontros presenciais (9 h)',
      'Até 3 profissionais da mesma área',
      'Componentes previstos na proposta',
      'Protocolos operacionais',
      '90 dias de acompanhamento',
    ],
  },
  excluded: {
    title: 'Fora do escopo',
    items: [
      'Certificação profissional ou regulatória',
      'Garantia de conformidade jurídica',
      'Licenças e APIs de terceiros',
      'Desenvolvimento de software completo',
      'Operação contínua dos agentes',
      'Outros processos ou treinamento ilimitado',
      'Garantia de ganho financeiro',
    ],
  },
  logistics: {
    title: 'Logística',
    items: [
      'Local na ORGANON ou no cliente, após análise técnica.',
      'Investimento definido após o diagnóstico.',
      'Sua empresa indica participantes e um responsável interno, fornece exemplos autorizados e mantém as licenças.',
    ],
  },
} as const;

export const faq = {
  title: 'Antes de começar.',
  items: [
    { q: 'O diagnóstico é mesmo gratuito?', a: 'Sim. É uma sessão online inicial, sem custo e sem obrigação de contratar.' },
    { q: 'Por que mapear o processo antes dos encontros?', a: 'O mapeamento define o que será construído e quais riscos precisam de revisão.' },
    { q: 'É preciso saber programar?', a: 'Os encontros são voltados a profissionais administrativos. Os pré-requisitos são confirmados no diagnóstico.' },
    { q: 'Quantas pessoas participam?', a: 'Até três profissionais da mesma área administrativa.' },
    { q: 'O que o investimento inclui?', a: 'Os itens listados em "Incluído", nos limites da proposta.' },
    { q: 'A ORGANON fornece as licenças?', a: 'Não. Licenças, assinaturas e APIs ficam a cargo da sua empresa.' },
    { q: 'Há certificação ou garantia de conformidade?', a: 'Não.' },
    { q: 'Posso levar para outras áreas?', a: 'Este escopo cobre um processo e uma área. Outros exigem nova proposta.' },
  ],
} as const;

export const form = {
  title: 'Qual processo você quer melhorar?',
  text: 'Descreva a atividade. Entraremos em contato para marcar o diagnóstico online.',
  fields: {
    nome: 'Nome',
    empresa: 'Empresa',
    cargo: 'Cargo ou função',
    email: 'E-mail corporativo',
    processo: 'Processo que deseja melhorar',
  },
  help: 'Exemplo: montar propostas a partir de pedidos por e-mail. Não inclua dados sensíveis.',
  consent: { before: 'Concordo em ser contatado sobre esta solicitação, conforme a ', link: 'Política de Privacidade', after: '.' },
  submit: 'Solicitar diagnóstico',
  sending: 'Enviando…',
  success: 'Solicitação recebida. Usaremos o e-mail informado para marcar o diagnóstico.',
  errors: {
    send: (email: string | null) =>
      `Não foi possível enviar. Seus dados continuam no formulário. Tente novamente${email ? ` ou escreva para ${email}` : ''}.`,
    empty: 'Preencha este campo.',
    email: 'Digite um e-mail no formato nome@empresa.com.br.',
    consent: 'Marque a caixa para podermos responder.',
  },
} as const;

export const footer = {
  privacy: 'Política de Privacidade',
  terms: 'Termos de Uso',
  notes: [
    'Fluxos e telas com dados fictícios. O desenho de cada processo é definido no diagnóstico.',
    'Claude é um produto da Anthropic. Licenças e consumo de API são contratados à parte.',
  ],
} as const;

/** Nomes acessíveis (só leitores de tela). Não aparecem na página. */
export const a11y = {
  skip: 'Pular para o conteúdo',
  home: 'ORGANON, início',
  nav: 'Principal',
  openMenu: 'Abrir menu',
  note: (n: number) => `Nota ${n}`,
  loose: 'Tarefas soltas do dia a dia',
  modeTabs: 'Versão do processo',
  regions: 'Regiões do processo',
  steps: 'Etapas do processo',
  mocks: {
    hero: 'Conversa com o assistente sobre o processo atual, com um cartão de documento.',
    diagnosis: 'Lista de etapas ao lado de um cartão com três oportunidades de uso da IA.',
    workspace: 'Tela de conversa com um pedido de aprovação: Aprovar e Devolver.',
    deliverables: 'Três documentos em leque.',
  },
} as const;
