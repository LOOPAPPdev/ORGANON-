import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { BottomSheet, Button, Chip, cn, Container, InlineGlyph, Logo, Marquee, ScrollHint, Text } from '@organon/ui';
import { TopBar } from '../../polis/_components/landing/layout/Navbar';
import { a11y, hero, nav } from '../content/pt-BR';
import { track } from '../lib/analytics';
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

/** Hero de /polis: marca, H1 em 2 linhas com glifos, ação, nota e rolagem. */
export function Hero() {
  return (
    <section id="topo" aria-labelledby="hero-titulo" className="flex flex-col pb-8 pt-16 md:pt-24 lg:min-h-[var(--hero-min-h)] lg:pb-[3.3125rem]">
      <Container className="flex flex-col items-center text-center">
        <Logo size="xl" />
        <Chip className="mt-6">{hero.eyebrow}</Chip>
        <h1 id="hero-titulo" className="mt-6 text-display font-[var(--weight-title)] leading-[1.3] tracking-[-0.02em]">
          <span className="lg:whitespace-nowrap">{hero.titleParts[0]}<InlineGlyph glyph="orb" tint="viz4" rotate={-6} /></span>{' '}
          <br className="hidden lg:block" />
          <span className="lg:whitespace-nowrap">{hero.titleParts[1]}<InlineGlyph glyph="spark" tint="soft" rotate={10} /></span>
        </h1>
        <Text variant="body-lg" className="mt-6 max-w-[38rem]">{hero.text}</Text>
        <div className="mt-10 flex w-full flex-col items-stretch sm:w-[var(--hero-field-w)]">
          <Button href={`#${FORM_ID}`} size="lg" fullWidth onClick={() => track('hero_cta_click')}>{hero.cta}</Button>
          <p className="mx-auto mt-3 text-label text-muted">{hero.support}</p>
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {hero.facts.map((f) => <li key={f}><Chip tone="field">{f}</Chip></li>)}
        </ul>
      </Container>
      <div className="mt-12 flex justify-center lg:mt-auto lg:pt-10"><ScrollHint href="#processo" label={nav.links[0].label} /></div>
      <Marquee label={a11y.loose} className="mt-10" items={[...hero.loose, ...hero.loose].map((t, i) => <Chip key={i} className="h-10 px-5">{t}</Chip>)} />
    </section>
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
