import raw from './polis.workflow.yaml?raw';
import { parseWorkflow } from './schema';

/** Texto do YAML embutido no bundle (Vite `?raw`): nenhuma requisição em runtime. */
export const workflowYaml: string = raw;

/** Boot: YAML validado uma vez por carregamento do módulo (CLAUDE.md do SOT §5). */
export const bootResult = parseWorkflow(raw);
