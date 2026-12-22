// A-R14 · /abap/studio — studios the signed-in person can open, rebuilt on @organon/ui.
// Behaviour kept from ABAP studio-index.tsx: staff sees every project except `default`;
// a guest sees the invited projects and, with exactly one, goes straight to it.
// The studio itself is A-R15, owned by the projects area: /projects/:projectId/studio.
import { redirect, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { accessOf, visibleProjects } from './lib/abap.server';
import { projectPath } from './lib/format';
import { Empty, LinkCard, RouteError, Screen } from './lib/screen';

export function meta() {
  return [{ title: 'Studio · ABAP · ORGANON' }];
}

export async function loader({ context }: LoaderFunctionArgs) {
  const access = accessOf(context);
  const projects = await visibleProjects(context, { includeDefault: false });
  if (access?.kind === 'guest' && projects.length === 1) throw redirect(projectPath(projects[0]!.id, '/studio'));
  return { projects };
}

export default function AbapStudioIndex() {
  const d = useLoaderData<typeof loader>();
  return (
    <Screen id="pattern-studio" eyebrow="Studio" title="Studios dos projetos" subtitle="Cada projeto de cliente tem um studio compartilhado com as pessoas convidadas.">
      {d.projects.length === 0 ? (
        <Empty title="Nenhum studio disponível" description="Quando você for convidado para um projeto, o studio dele aparece aqui." />
      ) : (
        <ul className="grid gap-[var(--grid-gutter)] sm:grid-cols-2" data-testid="studio-list">
          {d.projects.map((p) => (
            <li key={p.id}>
              <LinkCard to={projectPath(p.id, '/studio')} title={p.name} desc={p.code ?? p.id} />
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}

export function ErrorBoundary() {
  return <RouteError />;
}
