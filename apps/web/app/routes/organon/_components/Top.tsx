import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { BottomSheet, Button, cn, Logo } from '@organon/ui';
import { TopBar } from '../../polis/_components/landing/layout/Navbar';
import { a11y, nav } from '../content/pt-BR';
import { useActiveSection } from './hooks';
import { FORM_ID } from './NoteRef';

const IDS = nav.links.map((l) => l.id);

function Links({ active, onPick, vertical }: { active: string | null; onPick?: () => void; vertical?: boolean }) {
  return (
    <ul className={cn('flex', vertical ? 'flex-col' : 'items-center')}>
      {nav.links.map((l) => (
        <li key={l.id} className={cn(vertical && 'border-b border-line last:border-0')}>
          <Button href={`#${l.id}`} variant="ghost" size="sm" onClick={onPick} aria-current={active === l.id ? 'true' : undefined} className={cn(active === l.id ? 'text-action' : 'text-muted', vertical && 'h-12 w-full justify-start')}>
            {l.label}
          </Button>
        </li>
      ))}
    </ul>
  );
}

/** TopBar de /polis com as âncoras da página; no celular, as âncoras abrem no BottomSheet. */
export function Nav() {
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <TopBar>
        <a href="#topo" aria-label={a11y.home} className="inline-flex min-h-[var(--hit-min)] items-center rounded-field"><Logo size="sm" label="" /></a>
        <nav aria-label={a11y.nav} className="hidden lg:block"><Links active={active} /></nav>
        <div className="flex items-center gap-[var(--space-2)]">
          <Button href={`#${FORM_ID}`} size="sm" className="shrink-0">{nav.cta}</Button>
          <button type="button" aria-label={a11y.openMenu} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)} className="inline-flex size-[var(--hit-min)] items-center justify-center rounded-pill hover:bg-field lg:hidden">
            <Menu aria-hidden className="size-5" />
          </button>
        </div>
      </TopBar>
      <BottomSheet open={open} onClose={close} title={a11y.nav} snap="half">
        <nav aria-label={a11y.nav}><Links active={active} onPick={close} vertical /></nav>
      </BottomSheet>
    </>
  );
}

/** CTA fixo do celular (zona do polegar); some enquanto o formulário está visível. */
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
