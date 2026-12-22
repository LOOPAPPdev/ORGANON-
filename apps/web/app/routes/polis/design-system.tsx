import { redirect } from 'react-router';

/** /polis/design-system: endereço antigo. O design system é do ORGANON (marca central) e vive em /design-system. */
export function loader() {
  return redirect('/design-system', 301);
}

export default function PolisDesignSystemRedirect() {
  return null;
}
