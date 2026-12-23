import { useState } from 'react';
import { Input } from '@organon/ui';
import { SEMANTIC_ICONS, SemanticIcon, type SemanticIconName } from '@organon/ui/icons';

const NAMES = Object.keys(SEMANTIC_ICONS) as SemanticIconName[];

/** Searchable gallery of the semantic icon keys. */
export function IconGallery() {
  const [q, setQ] = useState('');
  const found = NAMES.filter((n) => `${n} ${SEMANTIC_ICONS[n].label}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-[var(--space-4)]">
      <Input label="Buscar ícone" hint={`${found.length} de ${NAMES.length} chaves`} value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="grid grid-cols-2 gap-[var(--space-2)] md:grid-cols-4">
        {found.map((n) => <li key={n} className="flex min-w-0 items-center gap-[var(--space-2)] text-caption text-muted"><SemanticIcon name={n} decorative className="size-5 shrink-0 text-text" /><span className="truncate" title={n}>{n}</span></li>)}
      </ul>
    </div>
  );
}
