import { Chip } from '../primitives/Chip';

export interface TechniqueFocus {
  technique: string;
  agent: string;
  /** Texto pronto, ex.: "Etapa 2/4 · Extrair atores" ou "4/4 etapas". */
  step: string;
}

export interface TechniqueHeaderProps {
  /** Ex.: "Fase 01 · Pensamento sistêmico". */
  eyebrow: string;
  title: string;
  objective?: string;
  /** Técnica em foco; omita quando a fase está bloqueada. */
  focus?: TechniqueFocus | null;
}

/** SectionIntro compacto: fase vista + técnica/agente/etapa da região selecionada ou da atividade em foco. */
export function TechniqueHeader({ eyebrow, title, objective, focus }: TechniqueHeaderProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="text-label font-[var(--weight-title)] text-muted">{eyebrow}</p>
        <h2 className="truncate text-title text-text">{title}</h2>
        {objective && <p className="line-clamp-1 text-cta text-muted" title={objective}>{objective}</p>}
      </div>
      {focus ? (
        <dl className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end" aria-label="Técnica em foco">
          <dt className="sr-only">Técnica</dt>
          <dd className="min-w-0"><Chip tone="field" title={focus.technique} className="max-w-72">{focus.technique}</Chip></dd>
          <dt className="sr-only">Agente</dt>
          <dd><Chip>{focus.agent}</Chip></dd>
          <dt className="sr-only">Etapa</dt>
          <dd><Chip tone="action">{focus.step}</Chip></dd>
        </dl>
      ) : null}
    </div>
  );
}
