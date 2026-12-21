import { redirect } from 'react-router';

/** `/admin` → `/admin/settings` (única tela administrativa migrada do ABAP, A-R18). */
export function loader() {
  throw redirect('/admin/settings');
}
