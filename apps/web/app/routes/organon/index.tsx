import { data, type ActionFunctionArgs, type ClientActionFunctionArgs, type LinksFunction, type MetaFunction } from 'react-router';
import '@organon/design-system/organon.css';
import { organonFonts } from '@organon/design-system/organon-fonts';
import { a11y, brand, hero } from './content/pt-BR';
import { parseLead } from './lib/lead';
import { deliverLead } from './lib/lead.server';
import { BeforeAfter } from './_components/BeforeAfter';
import { Diagnosis } from './_components/Diagnosis';
import { DiagnosisForm, type LeadResult } from './_components/DiagnosisForm';
import { Hero } from './_components/Hero';
import { Meetings } from './_components/Meetings';
import { MobileCta, Nav } from './_components/Nav';
import { Criteria, Deliverables, Faq, LandingFooter, Scope, Timeline } from './_components/Sections';
import { THEME } from './_components/shared';
import { Workspace } from './_components/Workspace';

const MAIN_ID = 'conteudo';

export const meta: MetaFunction = () => [
  { title: `${brand.name} · ${brand.line}` },
  { name: 'description', content: hero.text },
];

export const links: LinksFunction = () =>
  organonFonts.map((href) => ({ rel: 'preload', href, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' as const }));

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

/** /organon: landing ORGANON · Corporate AI Literacy (ADR-0004). */
export default function OrganonLanding() {
  return (
    <div data-theme={THEME.light} className="bg-bg">
      <a href={`#${MAIN_ID}`} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[var(--z-modal)] focus:rounded-pill focus:bg-surface focus:px-4 focus:py-3">{a11y.skip}</a>
      <Nav />
      <main id={MAIN_ID} tabIndex={-1} className="outline-none">
        <Hero />
        <BeforeAfter />
        <Diagnosis />
        <Criteria />
        <Meetings />
        <Workspace />
        <Timeline />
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
