/**
 * TODA a copy da landing. CONTENT_MODE = 'real': copy em pt-BR (auditoria 2026-12-22, P5/C6).
 * Os limites de LIMITS continuam validando cada texto. Os mockups ilustrativos (mock-data.ts)
 * ainda são da referência Muse, em inglês: ficam marcados com lang="en" até virarem telas do POLIS.
 */
import type { LimitKey } from '@organon/ui';

export const CONTENT_MODE = 'real' as const;

export const siteConfig = { name: 'POLIS', brand: 'ÓRGANON', domain: 'organon.app/polis' } as const;

/** Destinos reais (nada de âncora vazia). O dashboard pede login quando preciso. */
export const LINKS = {
  app: '/polis/dashboard',
  hub: '/hub',
  ds: '/design-system',
  presentation: '/apresentacao/',
} as const;

/** Texto com chave de limite associada — o teste de limites percorre todos. */
export interface Copy { text: string; limit: LimitKey }
const c = (text: string, limit: LimitKey): Copy => ({ text, limit });

export const nav = {
  cta: c('Abrir', 'navCta'),
  back: c('Hub ÓRGANON', 'chip'),
  skip: c('Pular para o conteúdo', 'chip'),
};

export const hero = {
  /** Título em 2 linhas: glifo após a 1ª palavra e no fim (como os stickers da referência). */
  titleParts: ['Problemas', ' públicos,', 'vistos como sistema'] as const,
  title: c('Problemas públicos, vistos como sistema', 'heroTitle'),
  accessCaption: c('Entre com a sua conta ÓRGANON para abrir o motor de análise.', 'legal'),
  cta: c('Abrir o POLIS', 'button'),
  secondary: c('Ver como funciona', 'button'),
  legal: c('Cada cliente tem os dados isolados no próprio projeto.', 'legal'),
  scrollHint: c('Saiba mais', 'chip'),
};

export const showcase = {
  title: c('Do diagnóstico à intervenção, em um só lugar', 'sectionTitle'),
  sub: c('Seis fases guiadas, 48 tarefas e evidências ligadas a cada decisão. A pessoa decide; o motor organiza.', 'sectionSub'),
  srMockup: c(`Painel em gradiente com a marca ${siteConfig.name}.`, 'legal'),
};

export const splits = {
  blocks: [
    ['Um assistente que conduz cada fase', 'O POLIS propõe a próxima tarefa, explica o método e mostra o que falta para avançar, do pensamento sistêmico à dinâmica de sistemas.'],
    ['Evidências ligadas a cada afirmação', 'Documentos, dados e entrevistas ficam presos à conclusão que sustentam. Inferido e simulado aparecem marcados como tal.'],
    ['Nada avança sem uma pessoa aprovar', 'O motor sugere; quem aprova é sempre uma pessoa. Nenhuma tarefa vira concluída ou verificada por conta própria.'],
    ['Dados de cada cliente isolados', 'Cada projeto guarda os próprios dados. Escrita em pastas externas só acontece com aprovação explícita.'],
    ['Metas, alavancas e próximos passos', 'Os pontos de alavancagem viram um plano com metas, responsáveis e critérios de verificação.'],
    ['Do diagrama ao modelo do sistema', 'Iceberg, laços causais e estoques e fluxos conectados: a mesma estrutura do diagnóstico até a simulação.'],
  ].map(([t, b]) => ({ title: c(t!, 'splitTitle'), body: c(b!, 'splitBody') })),
  vaultLink: c('Ver as regras de governança', 'splitLink'),
  srMockups: [
    'Conversa com o assistente, com um cartão de escolha de caminho.',
    'Duas telas de conversa: um cartão de documento e um companheiro abstrato.',
    'Tela de conversa com um pedido de aprovação: Permitir e Negar.',
    'Cartão de cofre somente leitura, com campos mascarados.',
    'Lista de metas ao lado de um cartão de ideias sugeridas.',
    'Grade de blocos de rede que se apagam nas bordas.',
  ].map((s) => c(s, 'legal')),
};

export const video = {
  title: c(`Como usar o ${siteConfig.name}`, 'sectionTitle'),
  sub: c('Um passeio guiado: da primeira pergunta ao plano de intervenção.', 'sectionSub'),
  play: c('Reproduzir vídeo', 'chip'),
  pause: c('Pausar vídeo', 'chip'),
};

export const learn = {
  title: c(`Por dentro do ${siteConfig.name}`, 'sectionTitle'),
  sub: c(`As escolhas por trás do ${siteConfig.name} e as regras que protegem quem o usa.`, 'sectionSub'),
  link: c('Ver a apresentação guiada', 'splitLink'),
  rows: [
    ['Método em seis fases', 'Pensamento sistêmico, modelagem e dinâmica de sistemas, em ordem.', LINKS.app],
    ['Evidência rastreável', 'Toda conclusão aponta para a fonte que a sustenta.', LINKS.app],
    ['Governança humana', 'Aprovar, concluir e excluir são sempre decisões de pessoas.', LINKS.presentation],
    ['Um só design system', 'POLIS, ABAP e EOP usam a mesma base visual do ÓRGANON.', LINKS.ds],
  ].map(([t, d, href]) => ({ title: c(t!, 'rowTitle'), desc: c(d!, 'rowDesc'), href: href! })),
};

export const finalCta = {
  title: c(`Pronto para usar o ${siteConfig.name}?`, 'sectionTitle'),
  cta: c('Abrir o POLIS', 'button'),
};

export const footer = {
  links: [
    ['Hub ÓRGANON', LINKS.hub],
    ['Design System', LINKS.ds],
    ['Apresentação', LINKS.presentation],
  ].map(([label, href]) => ({ label: c(label!, 'footerLink'), href: href! })),
  copyright: c(`© ${siteConfig.brand} 2026`, 'footerLink'),
  from: c('um produto', 'footerLink'),
};

/** Usado pelo teste de limites: todas as cópias da página. */
export const ALL_CONTENT = { nav, hero, showcase, splits, video, learn, finalCta, footer };
