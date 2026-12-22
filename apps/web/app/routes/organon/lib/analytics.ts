/** Eventos da landing (briefing §9). Só nomes e identificadores de interface; nunca conteúdo de campos. */
export type LandingEvent =
  | 'hero_cta_click'
  | 'diagnosis_section_view'
  | 'before_after_interaction'
  | 'implementation_demo_interaction'
  | 'faq_expand'
  | 'diagnosis_form_start'
  | 'diagnosis_form_submit'
  /** Reservado: só com confirmação do sistema de agendamento, que ainda não existe. Nada o dispara hoje. */
  | 'diagnosis_booked';

export interface LandingEventDetail { event: LandingEvent; target?: string }

/** Publica em `window.dataLayer` (GTM ou equivalente, se instalado) e como evento do DOM `organon:analytics`. */
export function track(event: LandingEvent, target?: string) {
  if (typeof window === 'undefined') return;
  const detail: LandingEventDetail = target === undefined ? { event } : { event, target };
  const w = window as Window & { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push(detail);
  window.dispatchEvent(new CustomEvent<LandingEventDetail>('organon:analytics', { detail }));
}
