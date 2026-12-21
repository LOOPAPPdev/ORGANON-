import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { SegmentedControl } from '../primitives/SegmentedControl';

export interface TabItem<T extends string> { id: T; label: string; content?: ReactNode }

export interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Nome acessível do `tablist`. */
  label: string;
  idBase?: string;
  className?: string;
  panelClassName?: string;
}

/**
 * Abas: alias semântico de `SegmentedControl` (role=tablist, ←/→/Home/End).
 * Se os itens têm `content`, renderiza o `tabpanel` ligado por `aria-controls`/`aria-labelledby`.
 */
export function Tabs<T extends string>({ items, value, onChange, label, idBase, className, panelClassName }: TabsProps<T>) {
  const auto = useId();
  const base = idBase ?? auto;
  const active = items.find((i) => i.id === value);
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <SegmentedControl items={items} value={value} onChange={onChange} label={label} idBase={base} className="self-start" />
      {active?.content !== undefined && (
        <TabPanel idBase={base} id={active.id} className={panelClassName}>{active.content}</TabPanel>
      )}
    </div>
  );
}

/** Painel de aba para quem controla o conteúdo fora de `Tabs` (mesmo `idBase`). */
export function TabPanel({ idBase, id, children, className }: { idBase: string; id: string; children: ReactNode; className?: string }) {
  return (
    <div role="tabpanel" id={`${idBase}-panel-${id}`} aria-labelledby={`${idBase}-tab-${id}`} tabIndex={0} className={cn('min-w-0 rounded-panel', className)}>
      {children}
    </div>
  );
}
