import type { ComponentType } from 'react';
import { loadScreen, type ScreenId } from '../screens';

/** Story of a real screen of apps/web (07 Page Storyboard). */
export function screen(id: ScreenId) {
  return {
    loaders: [async () => ({ Screen: await loadScreen(id) })],
    render: (_args: unknown, { loaded }: { loaded: Record<string, unknown> }) => {
      const Screen = loaded.Screen as ComponentType;
      return <Screen />;
    },
  };
}
