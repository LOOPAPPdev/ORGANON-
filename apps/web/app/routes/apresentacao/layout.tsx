// Layout da área: sem o header global (tela cheia de apresentação), aviso SIMULADO e noindex.
import { Outlet } from 'react-router';
import { Notice } from './Notice';
import { ROBOTS } from './data';

export const handle = { chrome: 'none' } as const;

export function headers() {
  return { 'X-Robots-Tag': ROBOTS, 'Referrer-Policy': 'no-referrer' };
}

export function meta() {
  return [{ name: 'robots', content: ROBOTS }];
}

export default function ApresentacaoLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text">
      <Notice />
      <Outlet />
    </div>
  );
}
