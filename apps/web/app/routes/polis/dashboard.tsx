import { useState } from 'react';
import { useSearchParams, type MetaFunction } from 'react-router';
import { createModel } from '@organon/workflows/engine';
import { bootResult } from '@organon/workflows/load';
import { WorkspaceActor } from './_components/dashboard/context';
import { Workspace } from './_components/dashboard/Workspace';
import { WorkflowError } from './_components/dashboard/WorkflowError';
import { parseDemoParams } from './_components/dashboard/demo-params';

export const meta: MetaFunction = () => [{ title: 'POLIS · Workspace' }];

/**
 * /polis/dashboard (alias /polis/app): valida o YAML no boot e monta o ator único do Workspace.
 * `?speed=0.5|1|2|4` e `?falha=<atividade>[,…]` preservados do SOT. Lidos via router (sem `window`), roda no SSR.
 */
export default function PolisDashboard() {
  const [params] = useSearchParams();
  // O ator lê o input só ao montar: trocar a query depois não reinicia o workflow (regra de ouro 9).
  const [input] = useState(() => (bootResult.ok ? { model: createModel(bootResult.workflow), ...parseDemoParams(params) } : null));
  if (!bootResult.ok || !input) return <WorkflowError errors={bootResult.ok ? [] : bootResult.errors} />;
  return (
    <WorkspaceActor.Provider options={{ input }}>
      <Workspace />
    </WorkspaceActor.Provider>
  );
}
