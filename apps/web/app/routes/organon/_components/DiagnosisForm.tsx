import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useActionData, useFetcher } from 'react-router';
import { Button, Container, Field, GradientBorderCard, Heading, Input, Section, Text, Textarea } from '@organon/ui';
import { company, form as copy } from '../content/pt-BR';
import { track } from '../lib/analytics';
import { LEAD_FIELDS, LEAD_MAX, parseLead, type LeadErrors, type LeadField } from '../lib/lead';
import { FORM_ID } from './NoteRef';

export interface LeadResult { ok: boolean; errors?: LeadErrors }

const AUTOCOMPLETE: Partial<Record<LeadField, string>> = { nome: 'name', empresa: 'organization', cargo: 'organization-title', email: 'email' };
const ORDER = [...LEAD_FIELDS, 'consentimento'] as const;

/** S11 em tokens do tema escuro, no cartão com borda em gradiente: valida no cliente e no servidor. Falha de envio preserva os campos. */
export function DiagnosisForm() {
  const fetcher = useFetcher<LeadResult>();
  const posted = useActionData() as LeadResult | undefined; // envio sem JavaScript
  const [errors, setErrors] = useState<LeadErrors>({});
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  const sending = fetcher.state !== 'idle';
  const result = sending ? undefined : fetcher.data ?? posted;
  const done = result?.ok === true;

  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const data = new FormData(e.currentTarget);
    const found = parseLead(data).errors;
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) { formRef.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return; }
    track('diagnosis_form_submit');
    void fetcher.submit(data, { method: 'post' });
  };
  const all = { ...result?.errors, ...errors };
  const msg = (k: LeadField | 'consentimento') => { const e = all[k]; return e ? copy.errors[e] : undefined; };
  const clear = (k: string) => setErrors((cur) => { const { [k as LeadField]: _, ...rest } = cur; return rest; });

  return (
    <Section id={FORM_ID} labelledBy="solicitar-titulo" data-theme="dark" className="text-text">
      <Container className="grid items-start gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Heading id="solicitar-titulo" level={2} size="h1">{copy.title}</Heading>
          <Text variant="body-lg">{copy.text}</Text>
        </div>
        <GradientBorderCard className="lg:col-span-7">
          {done ? (
            <p ref={doneRef} role="status" tabIndex={-1} className="flex items-start gap-3 text-body-lg outline-none">
              <CircleCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-action" />{copy.success}
            </p>
          ) : (
            <form
              ref={formRef}
              method="post"
              noValidate
              onSubmit={onSubmit}
              onFocus={() => { if (!started.current) { started.current = true; track('diagnosis_form_start'); } }}
              onChange={(e) => clear((e.target as unknown as HTMLInputElement).name)}
              className="flex flex-col gap-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {LEAD_FIELDS.filter((f) => f !== 'processo').map((f) => (
                  <Input key={f} name={f} type={f === 'email' ? 'email' : 'text'} label={copy.fields[f]} autoComplete={AUTOCOMPLETE[f]} maxLength={LEAD_MAX[f]} required error={msg(f)} disabled={sending} />
                ))}
              </div>
              <Field label={copy.fields.processo} hint={copy.help} error={msg('processo')}>
                {(c) => <Textarea {...c} name="processo" required rows={4} maxLength={LEAD_MAX.processo} disabled={sending} />}
              </Field>
              <div className="flex flex-col gap-1.5">
                <label className="flex min-h-[var(--hit-min)] items-start gap-3 py-2 text-cta">
                  <input type="checkbox" name="consentimento" value="sim" required disabled={sending} aria-invalid={msg('consentimento') ? true : undefined} aria-describedby={msg('consentimento') ? 'consentimento-err' : undefined} className="size-6 shrink-0 accent-action" />
                  <span>
                    {copy.consent.before}
                    {company.privacyUrl ? <a href={company.privacyUrl} className="text-action underline underline-offset-2">{copy.consent.link}</a> : copy.consent.link}
                    {copy.consent.after}
                  </span>
                </label>
                {msg('consentimento') && <p id="consentimento-err" className="flex items-start gap-1.5 text-cta"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{msg('consentimento')}</p>}
              </div>
              <Button type="submit" size="lg" fullWidth loading={sending} disabled={sending}>{sending ? copy.sending : copy.submit}</Button>
              <div role="alert">
                {result && !result.ok && !result.errors && (
                  <p id="envio-err" className="flex items-start gap-2 text-cta"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{copy.errors.send(company.email)}</p>
                )}
              </div>
            </form>
          )}
        </GradientBorderCard>
      </Container>
    </Section>
  );
}
