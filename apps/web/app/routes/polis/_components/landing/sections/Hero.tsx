import { Button, Container, InlineGlyph, Logo, ScrollHint } from '@organon/ui';
import { LINKS, hero } from '../content/site';

/** Hero Muse: marca, H1 em 2 linhas com glifos, acesso (legenda · Abrir o POLIS · Ver como funciona · nota) e "Saiba mais ↓" no rodapé. Sem formulário simulado (auditoria UX). */
export function Hero() {
  const [p1, p2, p3] = hero.titleParts;

  return (
    <section id="top" aria-labelledby="hero-title" className="flex flex-col pb-8 pt-16 md:pt-24 lg:min-h-[var(--hero-min-h)] lg:pb-[3.3125rem] lg:pt-[10.375rem]">
      <Container className="flex flex-col items-center text-center">
        <Logo variant="symbol" tone="blue" label="ÓRGANON" className="h-20" />
        <h1 id="hero-title" className="mt-10 text-display font-[var(--weight-title)] leading-[1.3] tracking-[-0.02em]">
          <span className="sm:whitespace-nowrap">
            {p1}
            <InlineGlyph glyph="orb" tint="viz4" rotate={-6} />
            {p2}
          </span>{' '}
          <br className="hidden sm:block" />
          <span className="sm:whitespace-nowrap">
            {p3}
            <InlineGlyph glyph="spark" tint="soft" rotate={10} />
          </span>
        </h1>

        <div className="mt-[4.25rem] flex w-full flex-col items-stretch sm:w-[var(--hero-field-w)]">
          <p className="text-cta text-muted">{hero.accessCaption.text}</p>
          <Button href={LINKS.app} size="lg" fullWidth className="mt-5">{hero.cta.text}</Button>
          <Button href="#showcase" size="lg" variant="secondary" fullWidth className="mt-3">{hero.secondary.text}</Button>
          <p className="mx-auto mt-3 max-w-80 text-label text-muted">{hero.legal.text}</p>
        </div>
      </Container>
      <div className="mt-16 flex justify-center lg:mt-auto">
        <ScrollHint href="#showcase" label={hero.scrollHint.text} />
      </div>
    </section>
  );
}
