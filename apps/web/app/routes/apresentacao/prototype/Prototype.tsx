// Protótipo móvel CLEMA (390×844) sobre @organon/ui. Estado em `state.ts` (puro).
import { useEffect, useReducer, useState } from 'react';
import { BottomSheet, Button, cn, MobileNavItem, MobileShell, Toast } from '@organon/ui';
import { can, OPERATION, roleOf, SCREENS, type ScreenId } from '../data';
import { current, initState, reducer, unread, type ProtoInit, type ProtoState } from './state';
import { Icon } from './icons';
import { PhoneFrame, TOUCH } from './parts';
import { Denied, Documentos, Fechamento, Login, Medicoes, Operacao, Painel, Pending, type ScreenProps } from './screens';
import { AskAi, Chat, Clientes, Fila, Fluxo, Mobilizacao, Navio, Notificacoes, NovaOperacao, Operacoes } from './screens2';

/** Auto-dismiss do toast (README do handoff: 3,2 s). */
const TOAST_S = 3.2;

const DRAWER: readonly ScreenId[] = ['painel', 'ops', 'op', 'fluxo', 'med', 'navio', 'docs', 'mob', 'fechar', 'cliente', 'chat', 'ai', 'fila', 'notif'];

function Screen({ s, send }: ScreenProps) {
  const id = current(s);
  if (id === 'painel' && !can('painel', s.role)) return <Denied s={s} send={send} />;
  switch (id) {
    case 'painel': return <Painel s={s} send={send} />;
    case 'op': return <Operacao s={s} send={send} />;
    case 'med': return <Medicoes s={s} send={send} />;
    case 'docs': return <Documentos s={s} send={send} />;
    case 'fechar': return <Fechamento s={s} send={send} />;
    case 'nova': return <NovaOperacao s={s} send={send} />;
    case 'fluxo': return <Fluxo s={s} send={send} />;
    case 'navio': return <Navio s={s} send={send} />;
    case 'chat': return <Chat s={s} send={send} />;
    case 'ai': return <AskAi s={s} send={send} />;
    case 'mob': return <Mobilizacao s={s} send={send} />;
    case 'cliente': return <Clientes s={s} send={send} />;
    case 'fila': return <Fila s={s} send={send} />;
    case 'notif': return <Notificacoes s={s} send={send} />;
    case 'ops': return <Operacoes s={s} send={send} />;
    default: return <Pending screen={id} />;
  }
}

export interface PrototypeProps extends ProtoInit {
  /** Notifica mudanças de estado (a apresentação guiada usa para narrar). */
  onState?: (s: ProtoState) => void;
}

export function Prototype({ onState, ...init }: PrototypeProps) {
  const [s, send] = useReducer(reducer, init, initState);
  const [sheet, setSheet] = useState(false);
  const id = current(s);

  useEffect(() => { onState?.(s); }, [s, onState]);
  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => send({ type: 'DISMISS_TOAST' }), TOAST_S * 1000);
    return () => clearTimeout(t);
  }, [s.toast]);

  const go = (screen: ScreenId) => { setSheet(false); send({ type: 'GO', screen }); };
  const meta = SCREENS[id];

  return (
    <PhoneFrame label={`Protótipo CLEMA · ${meta.code} ${meta.title}`}>
      {id === 'login' || !s.role ? (
        <Login s={s} send={send} />
      ) : (
        <MobileShell
          className="h-full min-h-0 max-w-none"
          title={meta.title}
          subtitle={`${meta.code} · ${id === 'painel' ? roleOf(s.role).name : OPERATION.name}`}
          onBack={s.stack.length > 1 ? () => send({ type: 'BACK' }) : undefined}
          actions={
            <button
              type="button"
              onClick={() => send({ type: 'GO', screen: 'notif' })}
              className={cn(TOUCH, 'relative inline-flex min-w-[var(--hit-min)] items-center justify-center gap-1 rounded-pill px-2 text-label hover:bg-field')}
            >
              <Icon name="bell" />
              <span className="sr-only">Notificações</span>
              {unread(s) > 0 && <span className="rounded-pill bg-action px-1.5 text-on-action tabular">{unread(s)}<span className="sr-only"> não lidas</span></span>}
            </button>
          }
          drawerTitle={`${roleOf(s.role).name} · ${roleOf(s.role).role}`}
          drawer={
            <div className="flex flex-col gap-1">
              {DRAWER.map((d) => (
                <MobileNavItem
                  key={d}
                  label={SCREENS[d].title}
                  active={d === id}
                  onClick={() => send({ type: 'RESET_TO', screen: d })}
                />
              ))}
              <MobileNavItem label="Sair" onClick={() => send({ type: 'LOGOUT' })} />
            </div>
          }
          bottomBar={
            <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center">
              <button type="button" onClick={() => go('ai')} className={cn(TOUCH, 'flex flex-col items-center justify-center gap-0.5 text-label text-muted')}>
                <Icon name="sparkles" />Ask AI
              </button>
              <button
                type="button"
                aria-label="Ações rápidas"
                onClick={() => setSheet(true)}
                className="grid size-[var(--mobile-fab)] place-items-center rounded-panel bg-action text-on-action shadow-float active:scale-[.96]"
              >
                <Icon name="plus" className="size-6" />
              </button>
              <button type="button" onClick={() => go('chat')} className={cn(TOUCH, 'flex flex-col items-center justify-center gap-0.5 text-label text-muted')}>
                <Icon name="chat" />Chat
              </button>
            </div>
          }
        >
          {s.offline && (
            <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-field bg-ink px-3 text-cta text-bg">
              <span className="py-2">Sem sinal. Você pode continuar; enviaremos depois.</span>
              <button type="button" onClick={() => send({ type: 'GO', screen: 'fila' })} className={cn(TOUCH, 'shrink-0 rounded-pill px-3 underline underline-offset-2 tabular')}>
                Fila ({s.queue.length})
              </button>
            </div>
          )}
          <Screen s={s} send={send} />
        </MobileShell>
      )}
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Ações rápidas" snap="half">
        <div className="flex flex-col gap-2">
          <Button variant="secondary" fullWidth onClick={() => go('med')}>Registrar medição</Button>
          <Button variant="secondary" fullWidth onClick={() => go('docs')}>Anexar documento</Button>
          <Button variant="secondary" fullWidth onClick={() => go('nova')}>Nova operação</Button>
          <Button variant="secondary" fullWidth onClick={() => go('chat')}>Nova mensagem</Button>
        </div>
      </BottomSheet>
      <div className="pointer-events-none absolute inset-x-4 bottom-20" role="status" aria-live="polite">
        {s.toast && (
          <Toast item={{ id: 1, message: s.toast, tone: 'info', duration: 0 }} onDismiss={() => send({ type: 'DISMISS_TOAST' })} />
        )}
      </div>
    </PhoneFrame>
  );
}
