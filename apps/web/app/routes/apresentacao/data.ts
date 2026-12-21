// Dados SIMULADOS da apresentação mobile CLEMA (ADR-0001: complemento só para apresentação).
// Estrutura e textos portados (reescritos) do handoff CleanSea e do Worker `clema`:
//   reference/design-handoff-cleansea-app (README + constantes STEPS/PH/DOCDEF/MONTHS/HISTORY/CAN)
//   deploy/prototipo/src/{apresentacao,roteiro,hub}.html
// Nenhum valor visual aqui: cores, medidas e motion vêm de @organon/design-system.

export const NOTICE =
  'Protótipo de design — dados simulados (SIMULADO), sem integrações reais. Não é o app de produção.';

export type RoleKey = 'felipe' | 'cecilia' | 'marcos' | 'joao' | 'paulo';

export interface Role {
  key: RoleKey;
  name: string;
  role: string;
  home: string;
}

export const ROLES: readonly Role[] = [
  { key: 'felipe', name: 'Felipe', role: 'Gestor', home: 'Painel' },
  { key: 'cecilia', name: 'Cecília', role: 'Gerente comercial', home: 'Painel' },
  { key: 'marcos', name: 'Marcos', role: 'Gerente operacional', home: 'Painel' },
  { key: 'joao', name: 'João', role: 'Visitador de bordo', home: 'Painel' },
  { key: 'paulo', name: 'Paulo', role: 'Motorista', home: 'Mobilização' },
];

export const roleOf = (k: RoleKey): Role => ROLES.find((r) => r.key === k) ?? (ROLES[0] as Role);

/** Matriz de permissões (proposta, a validar com o cliente). */
export const CAN = {
  painel: ['felipe', 'cecilia', 'marcos', 'joao'],
  pre: ['felipe', 'cecilia'],
  dur: ['joao'],
  pos: ['marcos'],
  attach: ['felipe', 'marcos', 'joao'],
  validate: ['felipe', 'marcos'],
  close: ['felipe'],
} as const satisfies Record<string, readonly RoleKey[]>;

export const can = (action: keyof typeof CAN, role: RoleKey | null): boolean =>
  role !== null && (CAN[action] as readonly RoleKey[]).includes(role);

// ---------- Processo (BPMN: 17 etapas, 5 fases) ----------
export interface Step {
  code: string;
  name: string;
  phase: 1 | 2 | 3 | 4 | 5;
  owner: RoleKey;
  tbd?: boolean;
}

export const STEPS: readonly Step[] = [
  { code: 'S01', name: 'Contato do cliente', phase: 1, owner: 'cecilia' },
  { code: 'S02', name: 'Fechar venda e acionar fluxo', phase: 1, owner: 'cecilia' },
  { code: 'S03', name: 'Registrar informações', phase: 1, owner: 'cecilia', tbd: true },
  { code: 'S04', name: 'Comunicar venda', phase: 1, owner: 'cecilia' },
  { code: 'S05', name: 'Preparar documentação', phase: 2, owner: 'marcos', tbd: true },
  { code: 'S06', name: 'Sobreaviso', phase: 2, owner: 'marcos' },
  { code: 'S07', name: 'Monitorar navio', phase: 2, owner: 'joao' },
  { code: 'S08', name: 'Acompanhar variáveis V1–V3', phase: 2, owner: 'joao', tbd: true },
  { code: 'S09', name: 'Estimar chegada', phase: 2, owner: 'marcos' },
  { code: 'S10', name: 'Confirmar chegada', phase: 2, owner: 'marcos' },
  { code: 'S11', name: 'Mobilizar motoristas', phase: 3, owner: 'felipe' },
  { code: 'S12', name: 'Deslocar Marcos', phase: 3, owner: 'marcos', tbd: true },
  { code: 'S13', name: 'Preparar formulários', phase: 3, owner: 'joao' },
  { code: 'S14', name: 'Executar operação', phase: 4, owner: 'marcos' },
  { code: 'S15', name: 'Recolher evidências', phase: 4, owner: 'joao' },
  { code: 'S16', name: 'Submeter certificados', phase: 5, owner: 'felipe' },
  { code: 'S17', name: 'Encerrar operação', phase: 5, owner: 'felipe' },
];

export const PHASES = [
  'Entrada comercial',
  'Preparação e monitoramento',
  'Mobilização',
  'Execução e evidências',
  'Controle e fechamento',
] as const;

export type DocId = 'D1' | 'D2' | 'D3' | 'D4';
export type DocStatus = 'faltando' | 'anexado' | 'validado' | 'reprovado';

export const DOCS: readonly { id: DocId; name: string; method: string; author: string }[] = [
  { id: 'D1', name: 'CETESB · Manifesto de Transporte (MTR)', method: 'Impresso', author: 'João' },
  { id: 'D2', name: 'Terrestre Ambiental · Manifesto de Carga', method: 'Manuscrito', author: 'João' },
  { id: 'D3', name: 'Premium Ambiental · Certificado MARPOL', method: 'Manuscrito', author: 'João' },
  { id: 'D4', name: 'Premium Ambiental · Certificado de coleta', method: 'Manuscrito', author: 'João' },
];

// ---------- Painel ----------
export type MonthKey = 'jun' | 'jul' | 'ago' | 'set' | 'out' | 'nov';
export const MONTHS: readonly { key: MonthKey; label: string; oil: string; garbage: string; source: string }[] = [
  { key: 'jun', label: 'Junho', oil: '26', garbage: '10', source: 'Coletado (POS) · junho' },
  { key: 'jul', label: 'Julho', oil: '55', garbage: '17', source: 'Coletado (POS) · julho' },
  { key: 'ago', label: 'Agosto', oil: '—', garbage: '—', source: 'Sem registros' },
  { key: 'set', label: 'Setembro', oil: '—', garbage: '—', source: 'Sem registros' },
  { key: 'out', label: 'Outubro', oil: '—', garbage: '—', source: 'Sem registros' },
  { key: 'nov', label: 'Novembro', oil: '133', garbage: '37', source: 'Previsto (PRE) · 7 operações · aguardando POS' },
];
export const HISTORY_TOTAL = { oil: '81', garbage: '27', source: 'Histórico · junho e julho · 6 operações' };

export const HISTORY: readonly { vessel: string; oil: string; taifa: string }[] = [
  { vessel: 'LEMESSOS NAPA', oil: '11 m³', taifa: '3 m³' },
  { vessel: 'LEADER', oil: '15 m³', taifa: '7 m³' },
  { vessel: 'LMZ FRANCISCO', oil: '23 m³', taifa: '1 m³' },
  { vessel: 'ULUSOY-17', oil: '14 m³', taifa: '3 m³' },
  { vessel: 'STALO', oil: '18 m³', taifa: '7 m³' },
  { vessel: 'LMZ ATLAS', oil: '—', taifa: '6 m³' },
];

export const ROLE_CARD: Record<RoleKey, { title: string; text: string; cta: string; to: ScreenId }> = {
  felipe: { title: 'Documentos pendentes', text: 'ANADOLU S tem documentos por anexar ou validar.', cta: 'Abrir documentos', to: 'docs' },
  cecilia: { title: 'Nova operação', text: 'Abra uma operação a partir do pedido do cliente.', cta: 'Nova operação', to: 'nova' },
  marcos: { title: 'Operação em campo', text: 'ANADOLU S está em mobilização.', cta: 'Abrir operação', to: 'op' },
  joao: { title: 'Fila de hoje', text: 'Registre a medição DURANTE a bordo do ANADOLU S.', cta: 'Registrar medição', to: 'med' },
  paulo: { title: 'Convocações', text: 'Sem convocações por responder.', cta: 'Ver mobilização', to: 'mob' },
};

// ---------- Operação seed (ANADOLU S) ----------
export interface Measure { v: number; who: string; when: string }
export interface OpState {
  done: number;
  meas: { pre: Measure | null; dur: Measure | null; pos: Measure | null };
  docs: Record<DocId, DocStatus>;
  protocol: string | null;
  closed: boolean;
}

export const OPERATION = {
  name: 'ANADOLU S',
  date: '14 NOV',
  imo: '9667758',
  agency: 'ORION',
  terminal: 'Saboo III',
  etb: '14/11',
  etc: '14/11',
  etcVessel: '12/11',
} as const;

export const SEED_OP: OpState = {
  done: 10,
  meas: {
    pre: { v: 15, who: 'Cecília', when: '05/11 09:12' },
    dur: null,
    pos: null,
  },
  docs: { D1: 'anexado', D2: 'faltando', D3: 'faltando', D4: 'faltando' },
  protocol: null,
  closed: false,
};

/** Margem de divergência ILUSTRATIVA (a confirmar com o cliente). */
export const DIVERGENCE_M3 = 2;
/** Protocolo simulado determinístico (sem Math.random no render). */
export const SIM_PROTOCOL = 'SIM-482117';

// ---------- Telas do protótipo ----------
export type ScreenId =
  | 'login' | 'painel' | 'op' | 'med' | 'docs' | 'fechar'
  | 'ops' | 'nova' | 'fluxo' | 'navio' | 'chat' | 'ai' | 'mob' | 'cliente' | 'fila' | 'notif';

export const SCREENS: Record<ScreenId, { code: string; title: string; built: boolean }> = {
  login: { code: 'M00', title: 'Login', built: true },
  painel: { code: 'M01', title: 'Painel', built: true },
  op: { code: 'M02', title: 'Operação', built: true },
  med: { code: 'M05', title: 'Medições', built: true },
  docs: { code: 'M07', title: 'Documentos', built: true },
  fechar: { code: 'M12', title: 'Fechamento', built: true },
  nova: { code: 'M03', title: 'Nova operação', built: true },
  fluxo: { code: 'M04', title: 'Fluxo', built: true },
  navio: { code: 'M06', title: 'Navio', built: true },
  chat: { code: 'M08', title: 'Chat', built: true },
  ai: { code: 'M09', title: 'Ask AI', built: true },
  mob: { code: 'M10', title: 'Mobilização', built: true },
  cliente: { code: 'M11', title: 'Navios e clientes', built: true },
  fila: { code: 'M13', title: 'Fila de envio', built: true },
  notif: { code: 'M14', title: 'Notificações', built: true },
  ops: { code: 'M15', title: 'Operações', built: true },
};

export const PENDING_SCREENS = (Object.keys(SCREENS) as ScreenId[]).filter((k) => !SCREENS[k].built);

// ---------- Apresentação guiada (12 passos) ----------
export interface DemoStep {
  title: string;
  who: string;
  act: string;
  key: string;
  ask: string;
  screen: ScreenId;
  role: RoleKey;
  op?: Partial<OpState>;
  offline?: boolean;
  beats: readonly string[];
  // Roteiro
  minutes: number;
  screens: string;
  show: string;
}

const READY_TO_CLOSE: Partial<OpState> = {
  done: 15,
  meas: {
    pre: { v: 15, who: 'Cecília', when: '05/11 09:12' },
    dur: { v: 18, who: 'João', when: '14/11 15:40' },
    pos: { v: 19, who: 'Marcos', when: '14/11 18:05' },
  },
  docs: { D1: 'validado', D2: 'validado', D3: 'validado', D4: 'validado' },
};

export const DEMO: readonly DemoStep[] = [
  {
    title: 'Painel', who: 'Felipe · Gestor', act: 'Visão', screen: 'painel', role: 'felipe', minutes: 3, screens: 'M01',
    key: 'O gestor vê o mês em segundos, sem abrir a planilha.',
    ask: 'Que números querem ver primeiro ao abrir o app?',
    show: 'Card do papel, insights de novembro (previsão PRE) e alternar para Histórico. Tabela de coletas POS.',
    beats: [
      'Felipe, o gestor, entra no app. O painel abre com o cartão do seu papel e o que precisa de atenção.',
      'Os insights de novembro mostram a previsão das operações abertas: sludge e garbage.',
      'Histórico soma os meses já fechados.',
      'Mais abaixo, a operação em curso: ANADOLU S, com o progresso nas 17 etapas.',
    ],
  },
  {
    title: 'Operação 14 NOV', who: 'Felipe · Gestor', act: 'Operação em curso', screen: 'op', role: 'felipe', minutes: 3, screens: 'M02',
    key: 'Cada operação mostra o que falta e quem é o responsável.',
    ask: 'Estes alertas são os que hoje causam problemas?',
    show: 'ANADOLU S: estado, alertas (divergência de ETC), barra de 5 fases e “Próxima etapa”.',
    beats: [
      'A operação ANADOLU S abre com estado, alertas e progresso por fase.',
      'O app mostra a próxima etapa e o responsável. Concluir avança o fluxo e registra autor e hora.',
      'Daqui se chega a tudo: medições, navio, documentos e equipe.',
    ],
  },
  {
    title: 'Medições', who: 'Felipe · Gestor', act: 'Operação em curso', screen: 'med', role: 'felipe', minutes: 3, screens: 'M05',
    op: { meas: { pre: { v: 15, who: 'Cecília', when: '05/11 09:12' }, dur: { v: 18, who: 'João', when: '14/11 15:40' }, pos: null } },
    key: 'Regra clara: POS vale mais que DURANTE, que vale mais que PRE.',
    ask: 'Qual a margem de divergência aceitável? (protótipo: 2 m³, ilustrativo)',
    show: 'PRE, DURANTE e POS lado a lado. Valor efetivo marcado “VALE”. Alerta de divergência.',
    beats: [
      'Três medições do mesmo sludge: PRE na venda, DURANTE a bordo, POS no fechamento.',
      'Vale sempre a mais recente. O valor efetivo leva a marca VALE.',
      'Se a diferença passar da margem, o app alerta. A margem de 2 m³ é ilustrativa.',
      'Felipe só edita a PRE. O campo valida o número antes de salvar.',
    ],
  },
  {
    title: 'Navio', who: 'Felipe · Gestor', act: 'Operação em curso', screen: 'navio', role: 'felipe', minutes: 3, screens: 'M06',
    key: 'Clima e chegada do navio deixam de depender de consulta manual.',
    ask: 'Que fontes usam hoje para o ETA? Praticagem, Semafórico, APS?',
    show: 'Posição AIS, ETA e clima em 4 indicadores.',
    beats: [
      'Posição AIS e ETA do navio, com a hora da última atualização.',
      'O clima resume vento, rajada, chuva e onda. Com frente fria, o app sugere reprogramar.',
    ],
  },
  {
    title: 'Fluxo', who: 'Felipe · Gestor', act: 'Operação em curso', screen: 'fluxo', role: 'felipe', minutes: 4, screens: 'M04',
    key: 'O processo da CleanSea virou o motor do app.',
    ask: 'Quem é dono das etapas S03, S05, S08 e S12? Se a chegada falhar, volta mesmo a S07?',
    show: '17 etapas em 5 fases e a decisão G-01.',
    beats: [
      'O fluxo é o processo da CleanSea: 17 etapas em 5 fases.',
      'Na fase 2, a decisão G-01: a chegada foi confirmada? Sim libera a mobilização. Não volta ao monitoramento.',
      'Etapas sem dono definido ficam marcadas “A definir”, para validar com o cliente.',
    ],
  },
  {
    title: 'Documentos', who: 'Felipe · Gestor', act: 'Operação em curso', screen: 'docs', role: 'felipe', minutes: 3, screens: 'M07',
    key: 'Nenhum certificado sai com documento em falta ou ilegível.',
    ask: 'Quem valida cada documento hoje?',
    show: 'D1 a D4: anexar por câmera ou arquivo, validar ou reprovar. Reprovar avisa o autor.',
    beats: [
      'Quatro documentos por operação, D1 a D4, cada um com o seu estado.',
      'A equipe anexa por câmera ou arquivo.',
      'Felipe ou Marcos validam. Reprovar avisa o autor, por exemplo “foto ilegível”.',
    ],
  },
  {
    title: 'Mobilização', who: 'Felipe → Paulo', act: 'Operação em curso', screen: 'mob', role: 'felipe', minutes: 3, screens: 'M10',
    key: 'A convocação dos motoristas fica registrada, com hora.',
    ask: 'Os motoristas usam smartphone próprio?',
    show: 'Convocar Paulo e Hélio. Mostrar o estado de cada motorista. Trocar para Paulo e “Confirmo”.',
    beats: [
      'Felipe escolhe os motoristas e envia a convocação.',
      'No celular de Paulo, motorista, chega o pedido. Ele confirma com um toque.',
    ],
  },
  {
    title: 'Nova operação', who: 'Cecília · Comercial', act: 'Campo', screen: 'nova', role: 'cecilia', minutes: 4, screens: 'M03',
    key: 'O histórico da planilha trabalha a favor do comercial.',
    ask: 'Estes campos bastam para abrir uma operação?',
    show: 'Buscar “STAR”: navio recorrente preenche agência e terminal.',
    beats: [
      'Cecília, do comercial, abre uma nova operação.',
      'Ela escreve STAR. O navio recorrente aparece, com histórico, e preenche agência e terminal.',
    ],
  },
  {
    title: 'Sem sinal', who: 'João · Visitador de bordo', act: 'Campo', screen: 'med', role: 'joao', offline: true, minutes: 3, screens: 'M05 · M13',
    key: 'No costado do navio, sem rede, o trabalho continua.',
    ask: 'Onde a rede falha mais na operação?',
    show: 'Com “sem sinal”, registrar DURANTE: a medição fica “pendente de envio”.',
    beats: [
      'João está a bordo, sem sinal. O app avisa e continua a funcionar.',
      'Ele registra a medição DURANTE.',
      'A medição entra na fila de envio, marcada “pendente de envio”.',
    ],
  },
  {
    title: 'Chat', who: 'Cecília · Comercial', act: 'Campo', screen: 'chat', role: 'cecilia', minutes: 2, screens: 'M08',
    key: 'A conversa fica junto da operação.',
    ask: 'O chat substitui ou complementa o WhatsApp?',
    show: 'Conversa por operação.',
    beats: ['Cada operação tem a sua conversa: toda a equipe, num só lugar.'],
  },
  {
    title: 'Ask AI', who: 'Felipe · Gestor', act: 'Inteligência e fechamento', screen: 'ai', role: 'felipe', minutes: 2, screens: 'M09',
    key: 'Só leitura: a IA consulta e cita, não decide nem altera.',
    ask: 'Que perguntas fariam ao histórico?',
    show: 'Perguntas prontas com fontes citadas.',
    beats: ['O Ask AI responde sobre o histórico das operações. Só lê, nunca altera. Cada resposta cita as fontes.'],
  },
  {
    title: 'Fechamento', who: 'Marcos → Felipe', act: 'Inteligência e fechamento', screen: 'fechar', role: 'felipe', op: READY_TO_CLOSE, minutes: 3, screens: 'M12',
    key: 'A operação fecha com prova completa e fica só leitura.',
    ask: 'Quem envia hoje ao SIGOR-MTR/CETESB?',
    show: 'Checklist S01–S15, POS e D1–D4. Submeter certificados (S16), protocolo SIM-xxxxxx, encerrar (S17).',
    beats: [
      'O fechamento confere tudo antes de submeter.',
      'POS registrado, documentos validados e etapas concluídas até S15.',
      'Checklist completo. Felipe submete os certificados e encerra a operação.',
    ],
  },
];

/** Tempo de leitura de uma legenda, em segundos (comportamento do Worker clema). */
export const READ = { minS: 2.6, maxS: 8, perCharS: 0.055, betweenStepsS: 1.2 } as const;
export const readSeconds = (caption: string): number =>
  Math.min(READ.maxS, Math.max(READ.minS, caption.length * READ.perCharS));

export const SPEEDS = [0.75, 1, 1.5, 2] as const;

// ---------- Roteiro do apresentador ----------
export const ACTS: readonly { title: string; desc: string; from: number; to: number }[] = [
  { title: 'Visão', desc: 'Painel e resultados', from: 1, to: 1 },
  { title: 'Operação em curso', desc: 'ANADOLU S, ponta a ponta', from: 2, to: 7 },
  { title: 'Abrir e trabalhar no campo', desc: 'Nova operação, sem sinal, chat', from: 8, to: 10 },
  { title: 'Inteligência e fechamento', desc: 'Ask AI e certificados', from: 11, to: 12 },
];

export const OPENING_MIN = 3;
export const QA_MIN = 6;

export const PREP: readonly string[] = [
  'Abrir /apresentacao em tela grande, zoom 100%.',
  'Testar a internet da sala. Ter o hotspot do celular pronto.',
  'Usar o protótipo livre (/apresentacao/app) com o seletor “Ver como”.',
  'Começar com simulações desligadas: sem sinal, atraso por clima, conflito.',
  'Tema claro.',
  'Ensaiar as etapas 4, 9 e 12: têm interruptores e confirmações.',
  'Ter esta página aberta noutra tela para notas.',
];

export const OPENING: readonly [string, string][] = [
  ['Contexto', 'Hoje a operação vive na planilha “Controle Operacional de Navios”, em WhatsApp e em papel.'],
  ['Proposta', 'Um app único para a equipe, do pedido do cliente ao certificado.'],
  ['Regra do jogo', 'É um protótipo navegável. Os dados são simulados. Nada é enviado a sistemas reais.'],
  ['Pedido', 'Interrompam. Cada “isso não é assim” vale ouro hoje.'],
];

export const DECISIONS: readonly [string, string, string, string][] = [
  ['Matriz de permissões', 'Proposta (E/L por papel)', 'Cada papel vê e edita o certo?', '1–12'],
  ['Donos de S03, S05, S08, S12', '“A definir”', 'Quem é responsável por cada etapa?', '5'],
  ['Retorno do G-01', 'Inferido para S07', 'Para onde volta se a chegada falhar?', '5'],
  ['Margem de divergência', '2 m³ (ilustrativo)', 'Qual o limite real?', '3'],
  ['Unidade de garbage', '“unid. a confirmar”', 'Medem em m³, kg ou sacos?', '1'],
  ['Integrações', 'Todas SIMULADAS', 'Qual vem primeiro: AIS, clima ou SIGOR-MTR?', '4 · 12'],
];

export const RISKS: readonly [string, string][] = [
  ['O cliente pergunta se já funciona de verdade', 'É o protótipo de design. Os dados e integrações são simulados (marca SIMULADO). O código começa após a aprovação.'],
  ['A internet cai na sala', 'Usar o hotspot. Aproveitar para mostrar a etapa 9 (sem sinal).'],
  ['“Isso não é assim no nosso processo”', 'Anotar na tabela de decisões. Não corrigir ao vivo.'],
  ['A IA vai decidir pela equipe?', 'Não. Só lê e cita registros. Não escreve nada.'],
  ['Tempo apertado', 'Cortar 10 (Chat) e 11 (Ask AI). Nunca cortar 3, 9 e 12.'],
];

export const CLOSING = {
  summary: 'Uma operação, um lugar: medições, documentos, equipe e certificado. Funciona sem sinal no cais. Cada papel vê só o que precisa.',
  next: [
    'Validar a matriz de permissões e as etapas “A definir”.',
    'Definir prioridade das integrações (AIS, SIGOR-MTR).',
    'Aprovar ACT-03, ACT-05 e ACT-06 para iniciar o código.',
  ],
} as const;

// ---------- SEO ----------
/** Igual ao Worker `clema`: motores de busca não indexam. */
export const ROBOTS = 'noindex, nofollow';
/** `meta` de cada página (o meta da rota mais funda substitui o do layout no React Router). */
export const pageMeta = (title: string) => [{ title: `${title} · Apresentação CLEMA · ORGANON` }, { name: 'robots', content: ROBOTS }];

// ---------- Navios e clientes (planilha "Controle Operacional de Navios") ----------
export interface Vessel {
  name: string;
  imo: string;
  agency: string;
  terminal: string;
  times: number;
  note?: string;
  noSludge?: boolean;
  history: readonly [string, string][];
}

export const VESSELS: readonly Vessel[] = [
  { name: 'STAR GENESIS', imo: '9457464', agency: 'CARGONAVE', terminal: '12A', times: 2, history: [['26/08', 'CARGONAVE · berço 12A · PRE sludge 15 m³, garbage 5'], ['04/09', 'CARGONAVE-CLEAN SEA · berço 12A · PRE sludge 15 m³'], ['05/09', 'DURANTE · berço 13/14 · sludge 16 m³ · TAIFA 6 m³']] },
  { name: 'ANADOLU S', imo: '9667758', agency: 'ORION', terminal: 'Saboo III', times: 2, history: [['06/07', 'WORLDSHIPPING · berço 32 · PRE 11 m³ · DURANTE 14 m³'], ['05/11', 'ORION · Saboo III · PRE 15 m³ · DURANTE 18 m³']] },
  { name: 'ILENAO', imo: '9524683', agency: 'MARTIN SHIPPING', terminal: 'TEAG', times: 2, history: [['25/08', 'MARTIN/WILSON · Ilha Barnabé · PRE sludge 12 m³'], ['09/09', 'MARTIN SHIPPING · TEAG · sem sludge, só garbage']] },
  { name: 'PERSEAS', imo: '9650638', agency: 'MARTIN SHIPPING', terminal: 'TGG', times: 1, noSludge: true, note: 'Restrição de terminal: TGG não permite a coleta de sludge.', history: [['20/10', 'MARTIN SHIPPING · TGG · só garbage · cobrança USD 700']] },
  { name: 'LMZ ATLAS', imo: '9741293', agency: 'ALPHAMAR', terminal: '20/21', times: 1, note: 'IMO 9741293 também aparece como LEMESSOS NAPA no PRE. Confirme o vínculo antes de salvar.', history: [['29/06', 'ALPHAMAR · 20/21 · sem sludge, só garbage · USD 500 a bordo']] },
  { name: 'ULUSOY-17', imo: '9734733', agency: 'CARGILL', terminal: '38', times: 1, history: [['01/07', 'CARGILL · berço 38 · PRE 20 · DURANTE 25 · POS 14 m³']] },
  { name: 'LEADER', imo: '9591973', agency: 'WILSON SONS', terminal: '20/21', times: 1, history: [['25/06', 'WILSON SONS · 20/21 · PRE 12 · DURANTE 12 · POS 15 m³']] },
];

export const findVessels = (q: string): Vessel[] => {
  const t = q.trim().toUpperCase();
  if (t.length < 3) return [];
  return VESSELS.filter((v) => v.name.includes(t) || v.imo.includes(t));
};

// ---------- Operações (M15) ----------
export type OpFilter = 'todas' | 'ativas' | 'fechadas';
export const OTHER_OPS: readonly { name: string; date: string; terminal: string; closed: boolean }[] = [
  { name: 'LEADER', date: '25/06', terminal: '20/21', closed: true },
  { name: 'ULUSOY-17', date: '01/07', terminal: '38', closed: true },
];

// ---------- Navio (M06) ----------
export const AIS = { position: 'Fundeadouro 3 · 4,2 mn da barra', speed: '0,4 kn', eta: '14/11 15:30', updated: '14/11 10:05' } as const;
export const WEATHER = {
  normal: [['Vento', '12 kn'], ['Rajada', '18 kn'], ['Chuva', '10%'], ['Onda', '0,8 m']],
  delay: [['Vento', '28 kn'], ['Rajada', '41 kn'], ['Chuva', '80%'], ['Onda', '2,6 m']],
} as const satisfies Record<string, readonly (readonly [string, string])[]>;
export const NO_API_SOURCES = ['Praticagem SP', 'Semafórico', 'APS', 'Ventusky'] as const;
/** "Atualizar" simulado (README: 900 ms), em segundos. */
export const REFRESH_S = 0.9;

// ---------- Mobilização (M10) ----------
export type DriverKey = 'paulo' | 'helio';
export type DriverStatus = 'nao_convocado' | 'aguardando' | 'confirmou' | 'recusou' | 'reconfirmar';
export const DRIVERS: readonly { key: DriverKey; name: string }[] = [
  { key: 'paulo', name: 'Paulo' },
  { key: 'helio', name: 'Hélio' },
];
export const DRIVER_LABEL: Record<DriverStatus, string> = {
  nao_convocado: 'não convocado',
  aguardando: 'aguardando',
  confirmou: 'confirmou',
  recusou: 'recusou',
  reconfirmar: 'a reconfirmar',
};

// ---------- Chat (M08) ----------
export interface ChatMessage { who: string; role: string; when: string; text: string; pending?: boolean }
export const CHAT_SEED: readonly ChatMessage[] = [
  { who: 'Cecília', role: 'Gerente comercial', when: '05/11 09:14', text: 'ANADOLU S, agência ORION, Saboo III. Sludge 15 m³ e garbage 5 previstos. Sem cobrança.' },
  { who: 'Marcos', role: 'Gerente operacional', when: '13/11 17:40', text: 'Documentação pronta. Sobreaviso para amanhã.' },
  { who: 'João', role: 'Visitador de bordo', when: '14/11 08:10', text: 'Navio fundeado. ETC informado pelo navio é 12/11; confirmo a bordo.' },
];

// ---------- Ask AI (M09) — respostas derivadas dos dados acima (SIMULADO) ----------
export interface AiAnswer { q: string; a: string; sources: readonly { label: string; to: ScreenId }[] }
export const AIQ: readonly AiAnswer[] = [
  {
    q: 'Quanto sludge está previsto para novembro?',
    a: '133 m³ (PRE) em 7 operações com ETB em novembro, entre elas ANADOLU S com 15 m³.',
    sources: [{ label: 'Painel · novembro', to: 'painel' }, { label: 'ANADOLU S', to: 'cliente' }],
  },
  {
    q: 'ANADOLU S já operou com a gente?',
    a: 'Sim, 2 vezes: 06/07 (WORLDSHIPPING, PRE 11 m³, DURANTE 14 m³) e 05/11 (ORION, PRE 15 m³, DURANTE 18 m³).',
    sources: [{ label: 'ANADOLU S · histórico', to: 'cliente' }],
  },
  {
    q: 'Que terminais não permitem coleta de sludge?',
    a: 'TGG: registrado na operação do PERSEAS (20/10), que teve só garbage.',
    sources: [{ label: 'PERSEAS', to: 'cliente' }],
  },
];
export const AI_UNKNOWN = 'Não encontrei registros que respondam a essa pergunta.';
/** "Respondendo…" simulado (README: 700 ms), em segundos. */
export const AI_THINK_S = 0.7;

export const CAN_MORE = {
  nova: ['felipe', 'cecilia'],
  ai: ['felipe', 'cecilia'],
  eta: ['felipe', 'marcos', 'joao'],
  dispatch: ['felipe'],
  mobView: ['felipe', 'marcos'],
} as const satisfies Record<string, readonly RoleKey[]>;
export const canMore = (action: keyof typeof CAN_MORE, role: RoleKey | null): boolean =>
  role !== null && (CAN_MORE[action] as readonly RoleKey[]).includes(role);
