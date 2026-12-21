// PLACEHOLDER (shell, T1.6). The area owner replaces this file; paths are relative to `app/`.
import { type RouteConfigEntry, index, route } from '@react-router/dev/routes';

export default [index('routes/projects/index.tsx'), route(':projectId/*', 'routes/projects/project.tsx')] satisfies RouteConfigEntry[];
