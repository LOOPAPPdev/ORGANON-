import type { MetaFunction } from 'react-router';
import { DesignSystemPage } from './_components/design-system/DesignSystemPage';

export const meta: MetaFunction = () => [{ title: 'POLIS · Design System' }];

/** /polis/design-system: catálogo interno (tokens, primitivas, mockups, iceberg). */
export default function PolisDesignSystem() {
  return <DesignSystemPage />;
}
