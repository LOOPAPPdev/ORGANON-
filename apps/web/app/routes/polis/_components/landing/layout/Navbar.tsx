import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@organon/ui';
import { Button, Container } from '@organon/ui';
import { LINKS, nav } from '../content/site';
import { Logo } from './Logo';

/** TopBar Muse: conteúdo livre; borda hairline após scrollY > 8. Usada por /polis e /organon. */
export function TopBar({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header
      className={cn(
        'sticky top-0 z-[var(--z-nav)] border-b bg-bg/80 backdrop-blur-md transition-colors duration-[var(--dur-base)]',
        scrolled ? 'border-line' : 'border-transparent',
      )}
    >
      <Container size="site" className="flex h-[var(--nav-h)] items-center justify-between gap-4">
        {children}
      </Container>
    </header>
  );
}

/** TopBar Muse: marca ÓRGANON · POLIS à esquerda; "Hub ÓRGANON" e "Abrir" à direita (a landing não tem o shell global). */
export function Navbar() {
  return (
    <TopBar>
      <Logo size="sm" />
      <div className="flex items-center gap-[var(--space-2)]">
        <Button href={LINKS.hub} size="sm" variant="ghost" className="hidden sm:inline-flex">{nav.back.text}</Button>
        <Button href={LINKS.app} size="sm" className="shrink-0">{nav.cta.text}</Button>
      </div>
    </TopBar>
  );
}
