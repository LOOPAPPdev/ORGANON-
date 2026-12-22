/** Textos das cenas web3 do SOT nesta landing. Só palavras do briefing (pt-BR.ts); nenhum texto novo. */
import type { ApprovalCopy, ControlCopy, GoalsCopy, InboxCopy, PersonalCopy } from '../../polis/_components/landing/mockups';
import { deliverables, hero, processCopy as p, workspace } from './pt-BR';

const [intake, search, draft, check] = p.steps;

/** Diagnóstico: o fluxo (lista) e onde a IA pode apoiar (cartão). */
export const diagnosisScene: GoalsCopy = {
  title: p.modes.proposto,
  items: hero.flow.map((label, i) => ({ label, state: i === 0 ? 'done' : i === 1 ? 'active' : 'open' })),
  ideasTitle: p.labels.ai,
  ideas: [intake, search, draft].map((s, i) => ({ title: p.nodes.atual[i]!, desc: s.ai })),
};

/** Dia 1: o processo atual, documentado e validado. */
export const day1Scene: PersonalCopy = {
  status: p.modes.atual,
  agent: intake.ai,
  doc: { site: hero.loose[0], title: p.modes.atual, rows: [p.labels.today, p.labels.bottleneck], file: hero.loose[1], fileType: p.nodes.atual[0] },
  user: intake.human,
  composer: p.nodes.atual[3],
  back: { agent: search.ai, user: [search.human] },
};

/** Dia 3: testar, revisar e transferir. */
export const day3Scene: InboxCopy = {
  tabs: ['Testes', 'Qualidade', 'Transferência'],
  count: 2,
  rows: [
    { who: 'IA', title: p.labels.ai, preview: check.ai },
    { who: 'VH', title: p.labels.human, preview: check.human },
  ],
};

export type Review = 'pendente' | 'aprovado' | 'devolvido';
export const REVIEW: Record<Review, string> = { pendente: p.nodes.proposto[2], aprovado: p.nodes.proposto[3], devolvido: draft.human };

/** Ambiente: a pessoa aprova ou devolve o rascunho. */
export const reviewScene = (review: Review): ControlCopy => ({
  status: REVIEW[review],
  agent: draft.ai,
  approval: {
    title: workspace.cards[3].text,
    pair: p.modes.proposto,
    quote: hero.flow[3],
    wallet: deliverables.cards[2].title,
    totalLabel: workspace.mock.panel[2],
    total: REVIEW[review],
    allow: workspace.mock.approve,
    deny: workspace.mock.reject,
  } satisfies ApprovalCopy,
});
