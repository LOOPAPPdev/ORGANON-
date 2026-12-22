import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Grid do Main Canvas (GRID-1): 12 colunas (≥ lg), 8 (md), 4 (< md); gutter 24/20/16/12. */
export function Grid({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('grid grid-cols-[repeat(var(--grid-cols),minmax(0,1fr))] gap-[var(--grid-gutter)]', className)} {...rest} />;
}

/** Vão no desktop → tablet (8 col.) → celular (4 col.). */
const SPAN = {
  3: 'col-span-2 md:col-span-4 lg:col-span-3',
  4: 'col-span-full md:col-span-4 lg:col-span-4',
  6: 'col-span-full md:col-span-4 lg:col-span-6',
  8: 'col-span-full lg:col-span-8',
  9: 'col-span-full lg:col-span-9',
  12: 'col-span-full',
} as const;

export interface ColProps extends ComponentProps<'div'> {
  /** 3 = KPI · 8 + 4 = gráfico + resumo · 6 + 6 = painéis iguais · 12 = tabela. */
  span?: keyof typeof SPAN;
  as?: 'div' | 'section' | 'li' | 'article';
}

export function Col({ span = 12, as: Tag = 'div', className, ...rest }: ColProps) {
  const T = Tag as 'div';
  return <T className={cn('min-w-0', SPAN[span], className)} {...rest} />;
}

/** Master-Detail: lista de 360 (26 % em 1440) e detalhe no resto; empilha abaixo de lg. */
export function MasterDetail({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('grid gap-[var(--grid-gutter)] lg:grid-cols-[var(--grid-master-w)_minmax(0,1fr)]', className)} {...rest} />;
}

/** Bloco de leitura: no máximo 65–75 caracteres por linha. */
export function Measure({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('max-w-[var(--measure)]', className)} {...rest} />;
}
