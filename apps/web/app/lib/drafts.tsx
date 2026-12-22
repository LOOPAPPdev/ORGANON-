import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import { Button, ConfirmDialog, SaveStatus, useUnsavedGuard } from '@organon/ui';

/**
 * Rascunho de formulário. Fica em `sessionStorage` (some ao fechar a aba) porque pode ter dados de cliente;
 * sair do sistema apaga todos.
 */
const PREFIX = 'organon-draft:';
const SAVE_AFTER_MS = 400;
const SKIP = new Set(['intent', 'stage', 'project', 'confirm']);

interface Draft { v: string; at: string; values: [string, string][] }

export function clearDrafts() {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(PREFIX)) sessionStorage.removeItem(k);
  } catch { /* sem armazenamento */ }
}

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const controls = (form: HTMLFormElement) =>
  (Array.from(form.elements) as Control[]).filter((c) =>
    !!c.name && !SKIP.has(c.name) && /^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName) && !['hidden', 'password', 'file', 'submit'].includes(c.type));
const isCheck = (c: Control): c is HTMLInputElement => c.type === 'checkbox' || c.type === 'radio';

function read(key: string, version: string): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(PREFIX + key) ?? 'null') as Draft | null;
    if (d && d.v !== version) { sessionStorage.removeItem(PREFIX + key); return null; }
    return d;
  } catch { return null; }
}

/** Ponha dentro do `<Form>`. `version` muda quando o servidor salva: um rascunho de versão antiga é descartado. */
export function FormDraft({ id, version }: { id: string; version: string }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  const [at, setAt] = useState<Date>();
  const [restored, setRestored] = useState(false);
  const pending = state !== 'idle';
  useUnsavedGuard(pending);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => pending && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    const form = anchor.current?.closest('form');
    if (!form) return;
    const d = read(id, version);
    if (d) {
      const left = [...d.values];
      for (const c of controls(form)) {
        const i = left.findIndex(([n, v]) => n === c.name && (!isCheck(c) || v === c.value));
        if (isCheck(c)) c.checked = i >= 0;
        else if (i >= 0) c.value = left[i]![1];
        if (i >= 0) left.splice(i, 1);
      }
      setRestored(true);
      setAt(new Date(d.at));
      setState('saved');
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      timer = undefined;
      const values = controls(form).filter((c) => !isCheck(c) || c.checked).map((c): [string, string] => [c.name, c.value]);
      const now = new Date();
      try {
        sessionStorage.setItem(PREFIX + id, JSON.stringify({ v: version, at: now.toISOString(), values } satisfies Draft));
        setAt(now);
        setState('saved');
      } catch { /* sem armazenamento: continua "não salvo" */ }
    };
    const onInput = (e: Event) => {
      if (SKIP.has((e.target as Control).name)) return;
      setState('dirty');
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_AFTER_MS);
    };
    // O envio libera a saída; o rascunho só é apagado quando o servidor muda a versão.
    const onSubmit = () => { clearTimeout(timer); save(); setState('idle'); };
    // Recarregar ou trocar de tela antes do intervalo: grava o que falta.
    const flush = () => { if (timer !== undefined) { clearTimeout(timer); save(); } };
    window.addEventListener('pagehide', flush);
    form.addEventListener('input', onInput);
    form.addEventListener('submit', onSubmit);
    return () => { flush(); window.removeEventListener('pagehide', flush); form.removeEventListener('input', onInput); form.removeEventListener('submit', onSubmit); };
  }, [id, version]);

  const discard = () => {
    try { sessionStorage.removeItem(PREFIX + id); } catch { /* sem armazenamento */ }
    anchor.current?.closest('form')?.reset();
    setRestored(false);
    setState('idle');
  };
  return (
    <div ref={anchor} className="flex min-h-[var(--hit-min)] flex-wrap items-center gap-[var(--space-2)] text-label text-muted" data-testid="form-draft">
      {restored && pending && <span>Rascunho recuperado.</span>}
      {state === 'dirty' && <SaveStatus state="dirty" />}
      {state === 'saved' && at && <span role="status">Rascunho guardado nesta aba. Falta enviar.</span>}
      {pending && <Button type="button" variant="ghost" size="sm" onClick={discard}>Descartar rascunho</Button>}
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        title="Sair sem enviar?"
        description="O texto não foi enviado. O rascunho fica guardado até você fechar esta aba."
        confirmLabel="Sair da página"
        cancelLabel="Continuar editando"
      />
    </div>
  );
}
