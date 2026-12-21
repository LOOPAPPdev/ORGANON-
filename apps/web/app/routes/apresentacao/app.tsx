// /apresentacao/app — protótipo livre (390×844) com "Ver como" e simulações, como o painel lateral do handoff.
import { useState } from 'react';
import { Button, cn, StatusPill } from '@organon/ui';
import { pageMeta, PENDING_SCREENS, ROLES, SCREENS, type RoleKey, type ScreenId } from './data';
import { Prototype } from './prototype/Prototype';
import { Sim, TOUCH } from './prototype/parts';

export const meta = () => pageMeta('Protótipo livre');

const BUILT = (Object.keys(SCREENS) as ScreenId[]).filter((k) => SCREENS[k].built);

export default function ProtoLivre() {
  const [role, setRole] = useState<RoleKey | null>(null);
  const [offline, setOffline] = useState(false);
  const [screen, setScreen] = useState<ScreenId | undefined>(undefined);
  const [gen, setGen] = useState(0);
  const remount = () => setGen((g) => g + 1);

  return (
    <div className="grid flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[auto_1fr] lg:p-6">
      <div className="flex justify-center">
        <Prototype key={gen} role={role} screen={role ? screen : 'login'} offline={offline} />
      </div>
      <aside aria-label="Controles do protótipo" className="flex max-w-[var(--container-narrow)] flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-h3">Protótipo livre</h1>
          <Sim />
        </div>
        <p className="text-cta text-muted">
          App navegável com os 5 papéis. Trocar o papel reinicia o protótipo com os dados simulados.
        </p>

        <section aria-labelledby="as-title" className="flex flex-col gap-2">
          <h2 id="as-title" className="text-title">Ver como</h2>
          <div role="group" aria-labelledby="as-title" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={role === null} onClick={() => { setRole(null); setScreen(undefined); remount(); }}
              className={cn(TOUCH, 'rounded-pill px-4 text-cta', role === null ? 'bg-action-soft text-action' : 'bg-field text-text')}>
              Login
            </button>
            {ROLES.map((r) => (
              <button key={r.key} type="button" aria-pressed={role === r.key} onClick={() => { setRole(r.key); setScreen(undefined); remount(); }}
                className={cn(TOUCH, 'rounded-pill px-4 text-cta', role === r.key ? 'bg-action-soft text-action' : 'bg-field text-text')}>
                {r.name} · {r.role}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="sim-title" className="flex flex-col gap-2">
          <h2 id="sim-title" className="text-title">Simulações</h2>
          <button
            type="button"
            role="switch"
            aria-checked={offline}
            onClick={() => { setOffline((o) => !o); remount(); }}
            className={cn(TOUCH, 'flex items-center justify-between gap-3 rounded-field bg-field px-4 text-cta')}
          >
            Sem sinal
            <span className={cn('rounded-pill px-2 text-label', offline ? 'bg-action text-on-action' : 'bg-surface text-muted')}>{offline ? 'ligado' : 'desligado'}</span>
          </button>
        </section>

        <section aria-labelledby="scr-title" className="flex flex-col gap-2">
          <h2 id="scr-title" className="text-title">Telas</h2>
          <ul className="flex flex-col">
            {BUILT.filter((k) => k !== 'login').map((k) => (
              <li key={k} className="flex items-center justify-between gap-2 border-b border-line py-1">
                <span className="text-cta">{SCREENS[k].code} {SCREENS[k].title}</span>
                <Button variant="ghost" disabled={!role} onClick={() => { setScreen(k); remount(); }}>Abrir</Button>
              </li>
            ))}
          </ul>
          {PENDING_SCREENS.length > 0 && (
            <>
              <p className="text-label text-muted">Pendentes (refazer no SOT):</p>
              <ul className="flex flex-wrap gap-2" aria-label="Telas pendentes">
                {PENDING_SCREENS.map((k) => <li key={k}><StatusPill state="bloqueada" label={`${SCREENS[k].code} ${SCREENS[k].title}`} /></li>)}
              </ul>
            </>
          )}
        </section>

        <nav aria-label="Outras páginas" className="flex flex-wrap gap-2">
          <Button href="/apresentacao">Apresentação guiada</Button>
          <Button variant="outline" href="/apresentacao/roteiro">Roteiro</Button>
        </nav>
      </aside>
    </div>
  );
}
