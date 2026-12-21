import { redirect } from 'react-router';
import type { Route } from './+types/_index';

/** `/`: signed in → /projects; otherwise → /polis (docs/contracts/routes.md). */
export function loader({ context }: Route.LoaderArgs) {
  throw redirect(context.user ? '/projects' : '/polis');
}

export default function Index() {
  return null;
}
