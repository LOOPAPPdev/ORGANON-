import { data, type ActionFunctionArgs, type ClientActionFunctionArgs, type MetaFunction } from 'react-router';
import { a11y, brand, hero } from './content/pt-BR';
import { parseLead } from './lib/lead';
import { deliverLead } from './lib/lead.server';
import { Deliverables, Faq, LandingFooter, Scope } from './_components/Closing';
import { Hero, Modules, Overview, Path } from './_components/Course';
import { DiagnosisForm, type LeadResult } from './_components/DiagnosisForm';
import { ProcessWorkspace } from './_components/ProcessWorkspace';
import { Criteria, Diagnosis, Workspace } from './_components/Rows';
import { MobileCta, Nav } from './_components/Top';

const MAIN_ID = 'conteudo';

export const meta: MetaFunction = () => [
  { title: `${brand.name} · ${brand.line}` },
  { name: 'description', content: hero.text },
];

export async function action({ request, context }: ActionFunctionArgs) {
  const { lead, errors } = parseLead(await request.formData());
  if (Object.keys(errors).length) return data<LeadResult>({ ok: false, errors }, { status: 400 });
  const ok = await deliverLead(context.cloudflare.env, lead);
  return data<LeadResult>({ ok }, { status: ok ? 200 : 502 });
}

/** Queda de rede vira erro de envio no formulário, sem trocar a página nem perder os campos. */
export async function clientAction({ serverAction }: ClientActionFunctionArgs): Promise<LeadResult> {
  try {
    return await serverAction<typeof action>();
  } catch {
    return { ok: false };
  }
}

/** Sem JavaScript as entradas animadas e os painéis fechados ficam visíveis. */
const NO_JS = `[style*="opacity:0"]{opacity:1!important;transform:none!important}
[data-accordion-panel]{grid-template-rows:1fr!important;opacity:1!important}
[data-nojs=show]{position:static!important;width:auto!important;height:auto!important;clip:auto!important;clip-path:none!important;white-space:normal!important}`;

/**
 * /organon: landing ORGANON · Corporate AI Literacy. Mesmo layout, cenas web3, workspace e tokens de /polis
 * e /polis/dashboard; só o texto é próprio (ADR-0006).
 */
export default function OrganonLanding() {
  return (
    <div className="bg-bg text-text">
      <noscript><style>{NO_JS}</style></noscript>
      <a href={`#${MAIN_ID}`} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[var(--z-modal)] focus:rounded-pill focus:bg-surface focus:px-4 focus:py-3">{a11y.skip}</a>
      <Nav />
      <main id={MAIN_ID} tabIndex={-1} className="outline-none">
        <Hero />
        <Overview />
        <Modules />
        <ProcessWorkspace />
        <Diagnosis />
        <Criteria />
        <Workspace />
        <Path />
        <Deliverables />
        <Scope />
        <Faq />
        <DiagnosisForm />
      </main>
      <LandingFooter />
      <MobileCta />
    </div>
  );
}
