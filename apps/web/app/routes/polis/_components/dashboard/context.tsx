import type { ReactNode } from 'react';
import { createActorContext } from '@xstate/react';
import { workspaceMachine, type WorkspaceInput } from '@organon/workflows/machine';

/** Ator único do Workspace; trocar de visão ou de tweak nunca recria o ator. */
const WorkspaceActor = createActorContext(workspaceMachine);

export function WorkspaceProvider({ input, children }: { input: WorkspaceInput; children: ReactNode }): ReactNode {
  return <WorkspaceActor.Provider options={{ input }}>{children}</WorkspaceActor.Provider>;
}

export function useWorkspace() {
  const c = WorkspaceActor.useSelector((s) => s.context);
  const value = WorkspaceActor.useSelector((s) => s.value);
  const { send } = WorkspaceActor.useActorRef();
  return { c, m: c.model, send, value };
}
