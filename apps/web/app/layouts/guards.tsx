import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigation } from 'react-router';
import { Button, Dialog, Input, useToast } from '@organon/ui';

const PROBE_MS = 5 * 60_000;
const WARN_MS = 2 * 60_000;

interface Probe { active: boolean; expiresAt: number | null; askUser: boolean }

async function probe(): Promise<Probe | null> {
  try {
    const r = await fetch('/auth/session', { headers: { Accept: 'application/json' } });
    return r.ok ? ((await r.json()) as Probe) : null;
  } catch {
    return null; // sem rede: o aviso de conexão cuida disso
  }
}

/** Intercepta envios antes do React (captura na janela). `block` devolve true para segurar o envio. */
function useSubmitGate(block: (form: HTMLFormElement, submitter: HTMLElement | null) => boolean) {
  const ref = useRef(block);
  ref.current = block;
  useEffect(() => {
    const on = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (form.method !== 'post' || form.dataset.gate === 'off') return;
      if (ref.current(form, e.submitter)) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    window.addEventListener('submit', on, true);
    return () => window.removeEventListener('submit', on, true);
  }, []);
}

/** Sessão no fim ou expirada: a pessoa entra de novo num diálogo, sem perder o que está na tela. */
export function SessionGuard() {
  const [open, setOpen] = useState(false);
  const [askUser, setAskUser] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const expiresAt = useRef<number | null>(null);
  const expired = useRef(false);
  const toast = useToast();

  const check = useCallback(async () => {
    const p = await probe();
    if (!p) return null;
    expired.current = !p.active;
    expiresAt.current = p.expiresAt;
    setAskUser(p.askUser);
    if (!p.active || (p.expiresAt !== null && p.expiresAt - Date.now() < WARN_MS)) setOpen(true);
    return p;
  }, []);

  useEffect(() => {
    void check();
    const id = setInterval(() => { if (document.visibilityState === 'visible') void check(); }, PROBE_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') void check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVisible); };
  }, [check]);

  useSubmitGate(() => {
    const over = expired.current || (expiresAt.current !== null && expiresAt.current <= Date.now());
    if (over) setOpen(true);
    return over;
  });

  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => body.set(k, String(v)));
    setBusy(true);
    setError(undefined);
    try {
      // `manual`: o servidor responde com um redirecionamento; o cookie novo vale do mesmo jeito.
      await fetch('/auth/password/login', { method: 'POST', body, redirect: 'manual' });
      const p = await probe();
      if (p?.active && (p.expiresAt === null || p.expiresAt - Date.now() > WARN_MS)) {
        expired.current = false;
        expiresAt.current = p.expiresAt;
        setOpen(false);
        toast.show('Sessão renovada. Seu trabalho continua na tela.', { tone: 'success' });
      } else setError(askUser ? 'Usuário ou senha não conferem. Tente de novo.' : 'A senha não confere. Tente de novo.');
    } catch {
      setError('Sem conexão. Tente de novo quando a rede voltar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="Entre de novo para continuar" closeLabel="Fechar">
      <form method="post" action="/auth/password/login" data-gate="off" onSubmit={login} className="flex flex-col gap-[var(--space-4)]">
        <p className="text-body text-muted">Sua sessão terminou ou está no fim. O que você escreveu continua nesta página.</p>
        {askUser && <Input label="Usuário" name="username" autoComplete="username" autoCapitalize="none" required data-autofocus />}
        <Input label="Senha de acesso" name="password" type="password" autoComplete="current-password" required data-autofocus={askUser ? undefined : true} error={error} />
        <Button type="submit" fullWidth loading={busy}>Entrar e continuar</Button>
      </form>
    </Dialog>
  );
}

/** Sem rede, o envio fica na tela. Quando a rede volta, a pessoa decide enviar: nada sai sozinho. */
export function OfflineGate() {
  const toast = useToast();
  const held = useRef<{ form: HTMLFormElement; submitter: HTMLElement | null } | null>(null);
  useSubmitGate((form, submitter) => {
    if (navigator.onLine) return false;
    held.current = { form, submitter };
    toast.show('Sem conexão. Nada foi enviado; os dados continuam na tela.', { tone: 'warning', duration: 6 });
    return true;
  });
  useEffect(() => {
    const on = () => {
      const h = held.current;
      held.current = null;
      if (!h?.form.isConnected) return;
      toast.show('A conexão voltou.', { tone: 'success', duration: 0, action: { label: 'Enviar agora', onClick: () => { if (h.form.isConnected) h.form.requestSubmit(h.submitter); } } });
    };
    window.addEventListener('online', on);
    return () => window.removeEventListener('online', on);
  }, [toast]);
  return null;
}

/** Resposta visual imediata a toda navegação ou envio. */
export function NavProgress() {
  const busy = useNavigation().state !== 'idle';
  return <div aria-hidden data-busy={busy || undefined} className="pointer-events-none fixed inset-x-0 top-0 z-[var(--z-toast)] h-0.5 origin-left scale-x-0 bg-action opacity-0 transition-[transform,opacity] duration-[var(--dur-slow)] ease-decel data-busy:scale-x-75 data-busy:opacity-100" />;
}
