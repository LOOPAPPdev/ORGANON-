import { useEffect, useState, type ComponentProps } from 'react';
import { Controls, Description, DocsContainer, Markdown, Primary, Stories, Subtitle, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { darkTheme, lightTheme } from '../../.storybook/theme';
import catalog from '../generated/catalog.json';
import { COMPONENTS } from '../registry/components';
import { ComponentSheet } from './sheets';
import { applyGlobals } from './globals';

const readmes = import.meta.glob<string>('../../../../packages/ui/docs/*.md', { query: '?raw', import: 'default', eager: true });
const readme = (doc?: string) => (doc ? readmes[`../../../../packages/ui/docs/${doc}.md`] : undefined);

/** Docs pages follow the toolbar theme and density, like the stories. */
export function ShowroomDocsContainer(props: ComponentProps<typeof DocsContainer>) {
  const [globals, setGlobals] = useState<{ theme?: string; density?: string }>(() => {
    const raw = new URLSearchParams(location.search).get('globals') ?? '';
    return Object.fromEntries(raw.split(';').map((p) => p.split(':')));
  });
  const theme = globals.theme ?? 'light';
  const density = globals.density ?? 'comfortable';
  useEffect(() => {
    const on = (e: { globals: Record<string, string> }) => setGlobals(e.globals);
    const channel = addons.getChannel();
    channel.on(GLOBALS_UPDATED, on);
    return () => channel.off(GLOBALS_UPDATED, on);
  }, []);
  useEffect(() => applyGlobals(theme, density), [theme, density]);
  return <DocsContainer {...props} theme={theme === 'dark' ? darkTheme : lightTheme} />;
}

/** Autodocs page: purpose, live example, props, usage, accessibility, dependencies, routes and all stories. */
export function ComponentDocs() {
  const { csfFile } = useOf('meta', ['meta']);
  const names = (csfFile.meta.parameters?.components as string[] | undefined) ?? [];
  const docs = [...new Set(names.map((c) => COMPONENTS[c]?.doc).filter(Boolean))] as string[];
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <Primary />
      <Controls />
      {names.length > 0 && (
        <Unstyled>
          <div className="my-[var(--space-8)] flex flex-col gap-[var(--space-6)]">
            {names.map((name) => <ComponentSheet key={name} name={name} entry={catalog.components.find((c) => c.name === name)} />)}
          </div>
        </Unstyled>
      )}
      <Stories includePrimary={false} title="Variantes, tamanhos e estados" />
      {docs.map((d) => <Markdown key={d}>{(readme(d) ?? '').replace(/^# (.*)$/m, '## Nota técnica · $1').replace(/^## (?!Nota)/gm, '### ')}</Markdown>)}
    </>
  );
}
