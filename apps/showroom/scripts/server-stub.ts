import type { Plugin } from 'vite';

/** Modules that only run in the Worker. In the app, React Router strips them from the client bundle. */
const SERVER_ONLY = /(\.server|@organon\/abap-core\/server|@organon\/database)$/;
const IMPORT = /import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"];?/g;

/**
 * Lets the storyboard render the REAL route modules of apps/web: named imports from server-only
 * modules become functions that throw. Screens receive data from fixtures; loaders and actions never run.
 */
export function rewriteServerImports(code: string): string {
  return code.replace(IMPORT, (all, typeOnly: string | undefined, names: string, from: string) => {
    if (typeOnly || !SERVER_ONLY.test(from)) return all;
    return names
      .split(',')
      .map((n) => n.trim())
      .filter((n) => n && !n.startsWith('type '))
      .map((n) => n.split(/\s+as\s+/).pop())
      .map((n) => `const ${n} = function serverOnly() { throw new Error('${n}: server-only, unavailable in the showroom'); } as any;`)
      .join(' ');
  });
}

export function serverStub(): Plugin {
  return {
    name: 'organon-showroom-server-stub',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0] ?? '';
      if (!/apps\/web\/app\/.*\.tsx?$/.test(file) || !code.includes('import')) return null;
      const next = rewriteServerImports(code);
      return next === code ? null : { code: next, map: null };
    },
  };
}
