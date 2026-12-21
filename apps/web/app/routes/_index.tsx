import { redirect } from 'react-router';
import type { Route } from './+types/_index';

/** `/`: signed in → /hub (central route dashboard); otherwise → /polis (docs/contracts/routes.md). */
export function loader({ context }: Route.LoaderArgs) {
  throw redirect(context.user ? '/hub' : '/polis');
}

export default function Index() {
  return null;
}
