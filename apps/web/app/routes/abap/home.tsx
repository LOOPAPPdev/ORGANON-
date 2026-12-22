// A-R01 · /abap — start screen of the ABAP area, rebuilt on @organon/ui.
// Behaviour kept from ABAP home.tsx (`homeFor`): a guest goes straight to the studio
// (one project → that studio). Staff gets the shortcuts instead of a bare redirect.
import { redirect, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { accessOf } from './lib/abap.server';
import { projectPath } from './lib/format';
import { LinkCard, RouteError, Screen } from './lib/screen';

export function meta() {
  return [{ title: 'ABAP · ORGANON' }];
}

export function loader({ context }: LoaderFunctionArgs) {
  const access = accessOf(context);
  if (access?.kind === 'guest') {
    throw redirect(access.projects.length === 1 ? projectPath(access.projects[0]!, '/studio') : '/abap/studio');
  }
  return { staff: access?.kind === 'staff' };
}

const SHORTCUTS = [
  { href: '/abap/dashboard', title: 'Dashboard', desc: 'Progresso, sinalizações e próximo gate do projeto.' },
  { href: '/projects', title: 'Projetos', desc: 'Atividades, evidências, planilha, documentos e modelos.' },
  { href: '/abap/agent', title: 'Agente do cliente', desc: 'Gerar e baixar o plugin do Claude do cliente.' },
  { href: '/abap/canvas', title: 'Canvas', desc: 'O mesmo modelo em infográfico, tutorial, BPMN, organograma e diagrama.' },
  { href: '/abap/studio', title: 'Studios', desc: 'Área compartilhada de cada projeto com as pessoas convidadas.' },
  { href: '/abap/showcase', title: 'Catálogo de componentes', desc: 'Componentes do @organon/ui em uso.' },
] as const;

export default function AbapHome() {
  useLoaderData<typeof loader>();
  return (
    <Screen id="abap-home" eyebrow="ABAP" title="Plataforma de serviços" subtitle="Governança dos projetos de clientes: escolha por onde começar.">
      <nav aria-label="Atalhos do ABAP">
        <ul className="grid gap-[var(--grid-gutter)] md:grid-cols-2" data-testid="abap-shortcuts">
          {SHORTCUTS.map((s) => (
            <li key={s.href}>
              <LinkCard to={s.href} title={s.title} desc={s.desc} />
            </li>
          ))}
        </ul>
      </nav>
    </Screen>
  );
}

export function ErrorBoundary() {
  return <RouteError />;
}
