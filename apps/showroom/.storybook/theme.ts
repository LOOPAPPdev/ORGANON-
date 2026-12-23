import { create } from 'storybook/theming/create';
import { dark, light } from '@organon/design-system/native';

type Mode = { color: Record<string, string> };
const FONT = "Inter, system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

/** Storybook chrome painted with ORGANON tokens (values come from @organon/design-system/native). */
const make = (base: 'light' | 'dark', t: Mode) =>
  create({
    base,
    brandTitle: 'ÓRGANON · Design System Showroom',
    fontBase: FONT,
    fontCode: MONO,
    colorPrimary: t.color.action,
    colorSecondary: t.color.action,
    appBg: t.color.bg,
    appContentBg: t.color.bg,
    appPreviewBg: t.color.bg,
    barBg: t.color.bg,
    textColor: t.color.text,
    barSelectedColor: t.color.action,
    barHoverColor: t.color.action,
    inputBg: t.color.surface,
    inputTextColor: t.color.text,
  });

export const lightTheme = make('light', light as unknown as Mode);
export const darkTheme = make('dark', dark as unknown as Mode);
