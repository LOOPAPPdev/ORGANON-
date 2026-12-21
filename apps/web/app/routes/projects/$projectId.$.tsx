import { data, type LoaderFunctionArgs } from 'react-router';
import { ProjectRouteError } from './components/feedback';
import { requireProject } from './lib/access.server';

/** `/projects/:projectId/<seção inexistente>`: valida o acesso (403 primeiro) e responde 404. */
export async function loader({ context, params }: LoaderFunctionArgs) {
  await requireProject(context, params.projectId);
  throw data('Esta seção não existe neste projeto.', { status: 404 });
}

export default function UnknownSection() {
  return null;
}

export { ProjectRouteError as ErrorBoundary };
