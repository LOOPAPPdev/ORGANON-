import type { MetaFunction } from 'react-router';
import { POLIS_FULLSCREEN } from './_components/shell-handle';
import { LandingPage } from './_components/landing/LandingPage';
import { siteConfig } from './_components/landing/content/site';

export const handle = POLIS_FULLSCREEN;

export const meta: MetaFunction = () => [{ title: siteConfig.name }];

/** /polis: Landing do SOT (layout Muse). */
export default function PolisLanding() {
  return <LandingPage />;
}
