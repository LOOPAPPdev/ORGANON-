import type { MetaFunction } from 'react-router';
import { DesignSystemPage } from './polis/_components/design-system/DesignSystemPage';

export const meta: MetaFunction = () => [{ title: 'ORGANON · Design System' }];

/** /design-system: catálogo do Design System ORGANON (marca central; POLIS é subproduto). */
export default function OrganonDesignSystem() {
  return <DesignSystemPage />;
}
