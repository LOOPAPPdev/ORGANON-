import { Container } from '@organon/ui';
import { LINKS, footer } from '../content/site';
import { Logo as OrganonLogo } from '@organon/ui';

/** Footer Muse: uma linha — © à esquerda, links legais ao centro, "um produto ÓRGANON" à direita. */
export function Footer() {
  return (
    <footer className="py-8">
      <Container size="site" className="flex flex-col items-center gap-4 text-label text-muted md:grid md:grid-cols-3 md:gap-6">
        <span className="md:justify-self-start">{footer.copyright.text}</span>
        <nav aria-label="Links do rodapé" className="md:justify-self-center">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {footer.links.map((l) => (
              <li key={l.label.text}>
                <a href={l.href} className="inline-flex min-h-[var(--hit-min)] items-center truncate transition-colors hover:text-text">{l.label.text}</a>
              </li>
            ))}
          </ul>
        </nav>
        <span className="inline-flex items-center gap-2 md:justify-self-end">
          {footer.from.text} <a href={LINKS.hub} aria-label="ÓRGANON, ir para o Hub" className="inline-flex min-h-[var(--hit-min)] items-center rounded-field"><OrganonLogo size="sm" label="" /></a>
        </span>
      </Container>
    </footer>
  );
}
