import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button, cn, Container, useFocusTrap, useMedia } from '@organon/ui';
import { a11y, brand, nav } from '../content/pt-BR';
import { useActiveSection } from './hooks';
import { FORM_ID } from './shared';

const IDS = nav.links.map((l) => l.id);

export function Wordmark() {
  return (
    <a href="#topo" aria-label={a11y.home} className="inline-flex min-h-[var(--hit-min)] items-center gap-2 rounded-field text-body font-[var(--weight-title)] text-text">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6">
        <path d="M6 7l12 0M6 7l6 11M18 7l-6 11" className="stroke-action" strokeWidth="1.5" />
        <circle cx="6" cy="7" r="3.5" className="fill-action" />
        <circle cx="18" cy="7" r="3.5" className="fill-viz-3" />
        <circle cx="12" cy="18" r="3.5" className="fill-success" />
      </svg>
      {brand.name}
    </a>
  );
}

function Links({ active, onPick, className, itemClass }: { active: string | null; onPick?: () => void; className?: string; itemClass?: string }) {
  return (
    <ul className={className}>
      {nav.links.map((l) => (
        <li key={l.id}>
          <a
            href={`#${l.id}`}
            onClick={onPick}
            aria-current={active === l.id ? 'true' : undefined}
            className={cn(
              'flex min-h-[var(--hit-min)] items-center rounded-pill px-3 text-cta transition-colors duration-[var(--dur-fast)]',
              active === l.id ? 'bg-action-soft text-action' : 'text-muted hover:text-text',
              itemClass,
            )}
          >
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Barra fixa de 64px; abaixo de 1024px, menu em gaveta com foco preso. */
export function Nav() {
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const wide = useMedia('(min-width: 64rem)');
  const drawer = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const shown = open && !wide;
  useFocusTrap(drawer, shown, close);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <>
      <header className={cn('sticky top-0 z-[var(--z-nav)] border-b bg-bg/90 backdrop-blur-md transition-colors duration-[var(--dur-base)]', scrolled ? 'border-line' : 'border-transparent')}>
        <Container className="flex h-[var(--nav-h)] items-center justify-between gap-4">
          <Wordmark />
          <nav aria-label={a11y.nav} className="hidden lg:block">
            <Links active={active} className="flex items-center" />
          </nav>
          <div className="flex items-center gap-2">
            <Button href={`#${FORM_ID}`} size="sm" className="hidden sm:inline-flex">{nav.cta}</Button>
            <button
              type="button"
              aria-label={a11y.openMenu}
              aria-expanded={shown}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
              className="inline-flex size-11 items-center justify-center rounded-pill hover:bg-field lg:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </Container>
      </header>
      {shown && (
        <div className="fixed inset-0 z-[var(--z-sheet)] flex justify-end">
          <div aria-hidden className="absolute inset-0 bg-[var(--color-overlay)]" onClick={close} />
          <div ref={drawer} role="dialog" aria-modal="true" aria-label={a11y.nav} tabIndex={-1} className="relative flex h-full w-80 max-w-full flex-col gap-6 overflow-y-auto bg-surface p-5 transition-transform duration-[var(--dur-base)] starting:translate-x-full">
            <button type="button" aria-label={a11y.closeMenu} onClick={close} className="inline-flex size-11 items-center justify-center self-end rounded-pill hover:bg-field">
              <X aria-hidden className="size-5" />
            </button>
            <nav aria-label={a11y.nav}><Links active={active} onPick={close} className="flex flex-col gap-1" itemClass="text-body" /></nav>
            <Button href={`#${FORM_ID}`} onClick={close} fullWidth>{nav.cta}</Button>
          </div>
        </div>
      )}
    </>
  );
}

/** CTA fixo do mobile; some enquanto o formulário está visível. */
export function MobileCta() {
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const el = document.getElementById(FORM_ID);
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setFormVisible(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (formVisible) return null;
  return (
    <div data-testid="cta-fixo" className="fixed inset-x-0 bottom-0 z-[var(--z-nav)] border-t border-line bg-bg px-[var(--gutter)] pt-3 pb-[calc(var(--space-3)+env(safe-area-inset-bottom))] md:hidden">
      <Button href={`#${FORM_ID}`} fullWidth>{nav.cta}</Button>
    </div>
  );
}
