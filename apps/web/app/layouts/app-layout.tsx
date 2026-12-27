import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useMatches, useNavigate, type LoaderFunctionArgs } from 'react-router';
import { Search } from 'lucide-react';
import { AppShell, BottomSheet, Button, CommandPalette, Logo, OfflineBanner, SemanticIcon, cn, type Command, type SemanticIconName } from '@organon/ui';
import { roleOf } from '@organon/permissions';
import { navAreasFor } from './areas';
import { NAV, type NavItem, type ShellAccount, type ShellHandle } from './nav';
import { NavProgress, OfflineGate, SessionGuard } from './guards';
import { NotificationCenter } from './notifications';
import { useShellIndex } from './shell-index';
import { applyDensity, applyTheme, readDensity, readTheme, type DensityChoice, type ThemeChoice } from '../lib/theme';

const MAIN_ID = 'conteudo';

/** Estado da sessão para o cabeçalho (auditoria U1): "Entrar" só sem sessão. */
export function loader({ context }: LoaderFunctionArgs): { account: ShellAccount | null } {
  const u = context.user;
  if (!u) return { account: null };
  const interactive = u.mode === 'password' || u.mode === 'dev' || u.mode === 'public';
  return { account: { label: u.name ?? (u.mode === 'password' ? u.email : 'Sessão ativa'), canLogout: interactive, role: roleOf(u) } };
}

function Brand() {
  return (
    <a href="/hub" className="inline-flex min-h-[var(--hit-min)] shrink-0 items-center rounded-field" aria-label="ÓRGANON, início">
      <Logo label="" />
    </a>
  );
}

const linkCls = (active: boolean) =>
  cn(
    'flex min-h-[var(--hit-min)] items-center gap-[var(--space-2)] rounded-item px-[var(--space-3)] text-label font-[var(--weight-title)] whitespace-nowrap',
    'transition-colors duration-[var(--dur-fast)] ease-standard',
    active ? 'bg-action-soft text-action' : 'text-muted hover:bg-field hover:text-text',
  );

/** Áreas da navegação para o papel da sessão. */
const navFor = (account: ShellAccount | null) => navAreasFor(account?.role ?? 'anonymous');

interface CurrentProject { id: string; code: string | null; name: string }

/** Projeto corrente: só o da URL (`:projectId` ou `?projeto=`) que o loader já autorizou. Nunca cookie nem armazenamento local. */
function useCurrentProject(): CurrentProject | null {
  const asked = new URLSearchParams(useLocation().search).get('projeto');
  for (const m of useMatches()) {
    const d = m.loaderData as { project?: CurrentProject; open?: { project?: CurrentProject } | null } | null | undefined;
    const project = d?.project ?? d?.open?.project;
    if (project && project.id === (m.params.projectId ?? asked)) return project;
  }
  return null;
}

/** Contexto na toolbar: área atual e projeto da rota (App Shell §1, "Título / Contexto"). */
function AreaContext() {
  const { pathname } = useLocation();
  const project = useCurrentProject();
  const area = NAV.find((i) => pathname === i.to.replace(/\/$/, '') || pathname.startsWith(i.to.replace(/\/$/, '') + '/'));
  if (!area) return null;
  const label = 'truncate font-[var(--weight-title)] text-text';
  const projectName = project && (project.code ? `${project.code} · ${project.name}` : project.name);
  return (
    <div className="flex min-w-0 items-center gap-[var(--space-2)] text-cta text-muted">
      <p className="hidden min-w-0 items-center gap-[var(--space-2)] md:flex">
        <span aria-hidden>/</span>
        <span className={label}>{area.label}</span>
      </p>
      {projectName && (
        <p data-testid="current-project" title={projectName} className="flex min-w-0 items-center gap-[var(--space-2)]">
          <span aria-hidden>/</span>
          <span className="sr-only">Projeto atual: </span>
          <span className={label}>{projectName}</span>
        </p>
      )}
    </div>
  );
}

/** Sidebar (≥ lg fixa; md em drawer). Itens `placement: 'more'` ficam num grupo separado. */
function AreaNav({ account }: { account: ShellAccount | null }) {
  const nav = navFor(account);
  const main = nav.filter((i) => i.placement !== 'more');
  const more = nav.filter((i) => i.placement === 'more');
  const item = (i: NavItem) => (
    <li key={i.to} className="shrink-0">
      <NavLink to={i.to} reloadDocument={i.document} className={({ isActive }) => linkCls(isActive)}>
        <SemanticIcon name={i.icon} decorative className="size-5" />
        {i.label}
      </NavLink>
    </li>
  );
  return (
    <div className="flex flex-col gap-[var(--space-4)]">
      <ul className="flex flex-col gap-[var(--space-1)]">{main.map(item)}</ul>
      <ul aria-label="Outras áreas" className="flex flex-col gap-[var(--space-1)] border-t border-line pt-[var(--space-4)]">{more.map(item)}</ul>
    </div>
  );
}

const THEMES: readonly { id: ThemeChoice; label: string; icon: SemanticIconName }[] = [
  { id: 'system', label: 'Sistema', icon: 'navegacao.tema-sistema' },
  { id: 'light', label: 'Claro', icon: 'navegacao.tema-claro' },
  { id: 'dark', label: 'Escuro', icon: 'navegacao.tema-escuro' },
];

/** Radiogroup nativo (setas trocam a opção). Padrão: seguir o sistema (Apple HIG). */
function ThemePicker() {
  const [choice, setChoice] = useState<ThemeChoice>('system');
  const name = useId();
  useEffect(() => setChoice(readTheme()), []);
  return (
    <fieldset className="flex flex-col gap-[var(--space-2)]">
      <legend className="mb-[var(--space-2)] text-label text-muted">Tema</legend>
      <div className="grid grid-cols-3 gap-[var(--space-1)] rounded-pill bg-field p-[var(--space-1)]">
        {THEMES.map((t) => (
          <label
            key={t.id}
            className={cn(
              'flex min-h-[var(--hit-min)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill text-cta font-[var(--weight-title)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-action',
              choice === t.id ? 'bg-surface text-text' : 'text-muted',
            )}
          >
            <input
              type="radio"
              name={name}
              value={t.id}
              checked={choice === t.id}
              onChange={() => { setChoice(t.id); applyTheme(t.id); }}
              className="sr-only"
            />
            <SemanticIcon name={t.icon} decorative className="size-4" />
            {t.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const DENSITIES: readonly { id: DensityChoice; label: string }[] = [
  { id: 'comfortable', label: 'Confortável' },
  { id: 'compact', label: 'Compacta' },
];

/** Densidade de tabelas e cards (GRID-1). Fica salva neste navegador. */
function DensityPicker() {
  const [choice, setChoice] = useState<DensityChoice>('comfortable');
  const name = useId();
  useEffect(() => setChoice(readDensity()), []);
  return (
    <fieldset>
      <legend className="mb-[var(--space-2)] text-label text-muted">Densidade</legend>
      <div className="grid grid-cols-2 gap-[var(--space-1)] rounded-pill bg-field p-[var(--space-1)]">
        {DENSITIES.map((d) => (
          <label
            key={d.id}
            className={cn(
              'flex min-h-[var(--hit-min)] cursor-pointer items-center justify-center rounded-pill text-cta font-[var(--weight-title)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-action',
              choice === d.id ? 'bg-surface text-text' : 'text-muted',
            )}
          >
            <input type="radio" name={name} value={d.id} checked={choice === d.id} onChange={() => { setChoice(d.id); applyDensity(d.id); }} className="sr-only" />
            {d.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Qualquer tela pode abrir a busca com este evento. */
export const OPEN_SEARCH = 'organon:open-search';

/** ⌘/Ctrl + K: áreas, projetos, atividades, aparência e conta. O botão na toolbar serve a quem não usa teclado. */
function GlobalSearch({ account }: { account: ShellAccount | null }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const go = (to: string, document?: boolean) => { if (document) window.location.assign(to); else void navigate(to); };
  const { index } = useShellIndex(open && account !== null);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(OPEN_SEARCH, on);
    return () => window.removeEventListener(OPEN_SEARCH, on);
  }, []);
  const icon = (name: SemanticIconName) => <SemanticIcon name={name} decorative className="size-5" />;
  const commands: Command[] = [
    ...navFor(account).map((i): Command => ({ id: i.to, label: i.label, hint: 'Área', icon: icon(i.icon), onSelect: () => go(i.to, i.document) })),
    ...index.projects.map((p): Command => ({ id: `project-${p.id}`, label: p.label, hint: 'Projeto', keywords: p.id, icon: icon('navegacao.projetos'), onSelect: () => go(`/projects/${encodeURIComponent(p.id)}`) })),
    ...THEMES.map((t): Command => ({ id: `theme-${t.id}`, label: `Tema: ${t.label}`, hint: 'Aparência', icon: icon(t.icon), onSelect: () => applyTheme(t.id) })),
    ...DENSITIES.map((d): Command => ({ id: `density-${d.id}`, label: `Densidade: ${d.label}`, hint: 'Aparência', onSelect: () => applyDensity(d.id) })),
    account
      ? { id: 'logout', label: 'Sair', hint: 'Conta', icon: icon('navegacao.sair'), onSelect: () => go('/logout', true) }
      : { id: 'login', label: 'Entrar', hint: 'Conta', icon: icon('navegacao.entrar'), onSelect: () => go('/login', true) },
    ...index.activities.map((a): Command => ({ id: `activity-${a.projectId}-${a.id}`, label: `${a.id} · ${a.title}`, hint: a.project, onSelect: () => go(`/projects/${encodeURIComponent(a.projectId)}/activities/${a.id}`) })),
  ];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className="inline-flex h-[var(--hit-min)] min-w-[var(--hit-min)] shrink-0 items-center justify-center gap-[var(--space-2)] rounded-pill px-[var(--space-3)] text-label text-muted hover:bg-field hover:text-text"
      >
        <Search aria-hidden className="size-5" />
        <span className="sr-only">Buscar e navegar</span>
        <kbd aria-hidden className="hidden rounded-tag border border-line px-[var(--space-1)] text-caption lg:inline">⌘K</kbd>
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} />
    </>
  );
}

function AccountPanel({ account }: { account: ShellAccount | null }) {
  return (
    <div className="flex flex-col gap-[var(--space-6)]">
      {account ? (
        <div className="flex items-center justify-between gap-[var(--space-3)]">
          <span className="flex min-w-0 items-center gap-[var(--space-2)]">
            <SemanticIcon name="navegacao.conta" decorative className="size-5 text-muted" />
            <span className="truncate text-body text-text">{account.label}</span>
          </span>
          {account.canLogout && (
            <Button href="/logout" variant="secondary" size="sm" iconLeft={<SemanticIcon name="navegacao.sair" decorative className="size-4" />}>
              Sair
            </Button>
          )}
        </div>
      ) : (
        <Button href="/login" fullWidth iconLeft={<SemanticIcon name="navegacao.entrar" decorative className="size-4" />}>
          Entrar
        </Button>
      )}
      <ThemePicker />
      <DensityPicker />
    </div>
  );
}

/** Menu da conta na toolbar (≥ md): disclosure; Esc e clique fora fecham; foco volta ao botão. */
function AccountMenu({ account }: { account: ShellAccount | null }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-[var(--hit-min)] max-w-[calc(var(--space-16)*4)] items-center gap-[var(--space-2)] rounded-pill bg-field px-[var(--space-4)] text-cta font-[var(--weight-title)] text-text hover:bg-field-hover"
      >
        <SemanticIcon name="navegacao.conta" decorative className="size-5" />
        <span className="truncate">{account ? account.label : 'Conta'}</span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute right-0 top-[calc(100%+var(--space-2))] z-[var(--z-dropdown)] w-[calc(var(--space-16)*5)] rounded-panel border border-line bg-surface p-[var(--space-4)] shadow-overlay"
      >
        <AccountPanel account={account} />
      </div>
    </div>
  );
}

/** Tab bar (< md): 4 áreas + "Mais" (Apple HIG: no máximo 5 itens; o resto num sheet). */
function TabBar({ account }: { account: ShellAccount | null }) {
  const [more, setMore] = useState(false);
  const { pathname } = useLocation();
  const nav = navFor(account);
  const main = nav.filter((i) => i.placement === 'tab');
  const extra = nav.filter((i) => i.placement !== 'tab');
  const extraActive = extra.some((i) => pathname.startsWith(i.to.replace(/\/$/, '')));
  useEffect(() => setMore(false), [pathname]);
  const tab = (active: boolean) =>
    cn(
      'flex min-h-[var(--mobile-bottom-bar-h)] w-full flex-col items-center justify-center gap-[var(--space-1)] text-label font-[var(--weight-title)]',
      active ? 'text-action' : 'text-muted',
    );
  return (
    <>
      <ul className="grid grid-cols-5">
        {main.map((i) => (
          <li key={i.to}>
            <NavLink to={i.to} reloadDocument={i.document} className={({ isActive }) => tab(isActive)}>
              <SemanticIcon name={i.icon} decorative className="size-6" />
              {i.label}
            </NavLink>
          </li>
        ))}
        <li>
          <button type="button" aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)} className={tab(extraActive)}>
            <SemanticIcon name="navegacao.mais" decorative className="size-6" />
            Mais
          </button>
        </li>
      </ul>
      <BottomSheet open={more} onClose={() => setMore(false)} title="Mais" closeLabel="Fechar">
        <div className="flex flex-col gap-[var(--space-6)]">
          <ul className="flex flex-col gap-[var(--space-1)]">
            {extra.map((i) => (
              <li key={i.to}>
                <NavLink to={i.to} reloadDocument={i.document} className={({ isActive }) => linkCls(isActive)}>
                  <SemanticIcon name={i.icon} decorative className="size-5" />
                  {i.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <AccountPanel account={account} />
        </div>
      </BottomSheet>
    </>
  );
}

/**
 * Troca de rota no cliente (App Shell SH-9): move o foco para o <h1> do canvas (tabindex=-1)
 * — ou para o <main>, se a tela não tiver h1 — e anuncia o título. A primeira renderização não mexe no foco.
 */
function RouteAnnouncer() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const id = window.setTimeout(() => {
      const main = document.getElementById(MAIN_ID);
      const h1 = main?.querySelector<HTMLElement>('h1');
      if (h1) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
        h1.classList.add('outline-none');
        h1.focus({ preventScroll: true });
      } else main?.focus({ preventScroll: true });
      setMsg(document.title);
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname]);
  return <p aria-live="polite" aria-atomic="true" className="sr-only">{msg}</p>;
}

/** Global web layout = `AppShell` from @organon/ui. Routes with `handle.chrome === 'none'` get only the skip link + main. */
export default function AppLayout({ loaderData }: { loaderData?: { account: ShellAccount | null } }) {
  const account = loaderData?.account ?? null;
  const handles = useMatches().map((m) => m.handle as ShellHandle | undefined);
  const bare = handles.some((h) => h?.chrome === 'none');
  const bleed = handles.some((h) => h?.bleed === true);
  if (bare) {
    return (
      <AppShell mainId={MAIN_ID} bleed={bleed}>
        <RouteAnnouncer />
        <Outlet />
      </AppShell>
    );
  }
  return (
    <AppShell
      mainId={MAIN_ID}
      bleed={bleed}
      skipLabel="Pular para o conteúdo"
      navLabel="Principal"
      tabBarLabel="Áreas"
      sidebarToggleLabel="Barra lateral"
      header={
        <>
          <Brand />
          <AreaContext />
          <div className="ml-auto flex shrink-0 items-center"><GlobalSearch account={account} />{account && <NotificationCenter />}</div>
          <div className="hidden md:block">
            <AccountMenu account={account} />
          </div>
          {!account && (
            <div className="md:hidden">
              <Button href="/login" variant="secondary" size="sm">Entrar</Button>
            </div>
          )}
        </>
      }
      nav={<AreaNav account={account} />}
      tabBar={<TabBar account={account} />}
    >
      <NavProgress />
      <RouteAnnouncer />
      <OfflineBanner />
      <OfflineGate />
      {account?.canLogout && <SessionGuard />}
      <Outlet />
    </AppShell>
  );
}
