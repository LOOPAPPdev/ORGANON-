import { cloneElement, isValidElement, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Check, ChevronDown, CircleAlert } from 'lucide-react';
import { cn } from '../lib/cn';

/** Props que o `Field` injeta no controle filho. */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: boolean;
}

export interface FieldProps {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  required?: boolean;
  id?: string;
  /** Um controle (`Select`, `Textarea`, `<input>`…) ou uma função que recebe as props de ligação. */
  children: ReactElement<Partial<FieldControlProps>> | ((control: FieldControlProps) => ReactNode);
  className?: string;
}

/**
 * Rótulo + controle + ajuda/erro, no formato do `Input` do SOT. Liga `id`, `aria-describedby`
 * e `aria-invalid`. Erro = anel ink + ícone + texto (nunca só cor).
 */
export function Field({ label, hideLabel, hint, error, required, id, children, className }: FieldProps) {
  const auto = useId();
  const controlId = id ?? auto;
  const hintId = `${controlId}-hint`;
  const errId = `${controlId}-err`;
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;
  const control: FieldControlProps = { id: controlId, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required };
  const node = typeof children === 'function' ? children(control) : isValidElement(children) ? cloneElement(children, control) : children;
  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)} data-invalid={error ? true : undefined}>
      <label htmlFor={controlId} className={cn('truncate text-cta font-[var(--weight-title)] text-text', hideLabel && 'sr-only')}>
        {label}
        {required && <span aria-hidden className="text-muted"> *</span>}
      </label>
      {node}
      {error ? (
        <p id={errId} className="flex items-start gap-1.5 text-cta text-text line-clamp-2">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="text-label text-muted line-clamp-2">{hint}</p>
      ) : null}
    </div>
  );
}

const CONTROL = cn(
  'w-full bg-field text-body text-text outline-none transition-colors duration-[var(--dur-fast)]',
  'hover:bg-field-hover focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-action',
  'aria-invalid:ring-2 aria-invalid:ring-ink disabled:cursor-not-allowed disabled:opacity-50',
);

export interface SelectOption { value: string; label: string; disabled?: boolean }
export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  options?: readonly SelectOption[];
  placeholder?: string;
  size?: 'md' | 'lg';
}

/** Select nativo (teclado e leitores de tela do sistema) com pele Field Muse: pílula, fundo field, chevron. */
export function Select({ options, placeholder, size = 'md', className, children, ...rest }: SelectProps) {
  return (
    <span className={cn('relative flex w-full items-center', className)}>
      <select
        className={cn(CONTROL, 'appearance-none truncate rounded-pill pl-5 pr-12', size === 'lg' ? 'h-[var(--control-h-lg)]' : 'h-[var(--control-h-md)]')}
        {...rest}
      >
        {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
        {options?.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-5 size-4 text-muted" />
    </span>
  );
}

export type TextareaProps = ComponentProps<'textarea'>;

/** Texto longo: fundo field, raio de campo (não pílula, por ter várias linhas), redimensiona na vertical. */
export function Textarea({ className, rows = 4, ...rest }: TextareaProps) {
  return <textarea rows={rows} className={cn(CONTROL, 'min-h-24 resize-y rounded-field px-5 py-3 placeholder:text-muted', className)} {...rest} />;
}

export interface SwitchProps extends Omit<ComponentProps<'button'>, 'onChange' | 'role'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Nome acessível e rótulo visível. */
  label: string;
  hideLabel?: boolean;
  /** Texto de estado ao lado (padrão Ativo/Inativo). `null` oculta. */
  stateLabels?: readonly [on: string, off: string] | null;
}

/**
 * Liga/desliga: `role=switch` + `aria-checked`. Estado por posição do knob + ícone ✓ + texto, nunca só cor.
 * Alvo de toque ≥ --hit-min.
 */
export function Switch({ checked, onCheckedChange, label, hideLabel, stateLabels = ['Ativo', 'Inativo'], className, disabled, ...rest }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn('inline-flex min-h-[var(--hit-min)] items-center gap-3 rounded-pill text-cta text-text disabled:cursor-not-allowed disabled:opacity-50', className)}
      {...rest}
    >
      <span
        aria-hidden
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-pill p-0.5 transition-colors duration-[var(--dur-fast)]',
          checked ? 'bg-action' : 'bg-field ring-1 ring-line-strong',
        )}
      >
        <span
          className={cn(
            'flex size-6 items-center justify-center rounded-pill bg-surface shadow-sm transition-transform duration-[var(--dur-fast)] ease-standard',
            checked ? 'translate-x-5 text-action' : 'translate-x-0',
          )}
        >
          {checked && <Check className="size-3.5" />}
        </span>
      </span>
      <span className={cn('font-[var(--weight-title)]', hideLabel && 'sr-only')}>{label}</span>
      {stateLabels && <span aria-hidden className="text-label text-muted">{checked ? stateLabels[0] : stateLabels[1]}</span>}
    </button>
  );
}
