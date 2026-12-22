// `/hub` — central dashboard with every route of ORGANON (owner decision 2026-12-21).
// Staff only: a guest goes to their studio (same rule as homeFor). Visual only from @organon/ui.
import { Link, redirect, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Chip, Col, GettingStarted, Grid, PageHeader, useStoredState } from '@organon/ui';
import { homeFor } from '@organon/permissions';
import { START_KEY } from '../../lib/theme';
import { OPEN_SEARCH } from '../../layouts/app-layout';
import { HUB_GROUPS, HUB_LINKS, type HubLink } from './catalog';

export function meta() {
  return [{ title: 'Hub · ORGANON' }];
}

export function loader({ context }: LoaderFunctionArgs) {
  const access = context.user?.access;
  if (access?.kind === 'guest') throw redirect(homeFor(access));
  return null;
}

const ACCESS_LABEL: Record<HubLink['access'], string> = { publica: 'Pública', login: 'Requer login' };

function HubCard({ link }: { link: HubLink }) {
  const body = (
    <Card interactive pad="density" className="flex h-full min-h-[var(--hit-min)] flex-col gap-2">
      <span className="flex items-center justify-between gap-3">
        <span className="truncate text-body font-[var(--weight-heading)] text-text">{link.title}</span>
        {/* Quem vê o hub já entrou: só "Pública" informa algo (auditoria U2). */}
        {link.access === 'publica' && <Chip tone="field" className="shrink-0">{ACCESS_LABEL[link.access]}</Chip>}
      </span>
      <span className="line-clamp-2 text-cta text-muted">{link.desc}</span>
      <code className="truncate text-label text-muted">{link.href}</code>
    </Card>
  );
  const cls = 'block h-full rounded-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action';
  return link.document ? (
    <a href={link.href} className={cls}>{body}</a>
  ) : (
    <Link to={link.href} className={cls} prefetch="none">{body}</Link>
  );
}

interface StartState { done: string[]; skipped: boolean }

function Start() {
  const [state, setState] = useStoredState<StartState>(START_KEY, { done: [], skipped: false });
  if (state.skipped) return null;
  const mark = (id: string) => setState({ ...state, done: [...new Set([...state.done, id])] });
  return (
    <div data-start-card>
      <GettingStarted
        done={new Set(state.done)}
        onSkip={() => setState({ ...state, skipped: true })}
        steps={[
          { id: 'project', title: 'Abra um projeto', desc: 'Cada cliente tem o seu, com dados isolados.', action: <Button href="/projects" variant="outline" size="sm" className="mt-[var(--space-2)]" onClick={() => mark('project')}>Ver projetos</Button> },
          { id: 'search', title: 'Busque sem o mouse', desc: '⌘K ou Ctrl+K acha áreas, projetos e atividades.', action: <Button variant="outline" size="sm" className="mt-[var(--space-2)]" onClick={() => { mark('search'); window.dispatchEvent(new Event(OPEN_SEARCH)); }}>Abrir a busca</Button> },
          { id: 'evidence', title: 'Registre uma evidência', desc: 'Sem ela, uma atividade não pode ser concluída.', action: <Button href="/projects/default/activities" variant="outline" size="sm" className="mt-[var(--space-2)]" onClick={() => mark('evidence')}>Ver atividades</Button> },
        ]}
      />
    </div>
  );
}

export default function Hub() {
  const total = HUB_LINKS.length;
  const publicas = HUB_LINKS.filter((l) => l.access === 'publica').length;
  return (
    <div className="flex flex-col gap-8" data-component-id="hub">
      <PageHeader
        eyebrow="ORGANON"
        title="Hub central"
        subtitle={`${total} rotas em ${HUB_GROUPS.length} áreas · ${publicas} públicas, ${total - publicas} com login.`}
      />
      <Start />
      {HUB_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`hub-${g.id}`} className="flex flex-col gap-4" data-testid={`hub-${g.id}`}>
          <div className="flex flex-col gap-1">
            <h2 id={`hub-${g.id}`} className="text-title font-[var(--weight-heading)] text-text">{g.title}</h2>
            <p className="text-cta text-muted">{g.desc}</p>
          </div>
          <Grid role="list">
            {g.links.map((l) => (
              <Col key={l.href} span={4} role="listitem"><HubCard link={l} /></Col>
            ))}
          </Grid>
        </section>
      ))}
    </div>
  );
}
