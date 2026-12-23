import type { Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import { ToastProvider } from '@organon/ui';
import { breakpoints } from '@organon/design-system/tokens';
import { ComponentDocs, ShowroomDocsContainer } from '../src/kit/docs';
import { applyGlobals } from '../src/kit/globals';
import './preview.css';

const vp = (name: string, width: number, height: number, type: 'mobile' | 'tablet' | 'desktop') => ({ name, type, styles: { width: `${width}px`, height: `${height}px` } });

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: { title: 'Tema', icon: 'contrast', dynamicTitle: true, items: [{ value: 'light', title: 'Claro' }, { value: 'dark', title: 'Escuro' }] },
    },
    density: {
      description: 'Densidade',
      toolbar: { title: 'Densidade', icon: 'component', dynamicTitle: true, items: [{ value: 'comfortable', title: 'Confortável' }, { value: 'compact', title: 'Compacta' }] },
    },
  },
  initialGlobals: { theme: 'light', density: 'comfortable' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: { test: 'error' },
    docs: { container: ShowroomDocsContainer, page: ComponentDocs, codePanel: true },
    backgrounds: { disable: true },
    viewport: {
      options: {
        mobile: vp('Celular · 390', 390, 844, 'mobile'),
        md: vp(`Tablet · ${breakpoints.md}`, breakpoints.md, 1024, 'tablet'),
        lg: vp(`Desktop compacto · ${breakpoints.lg}`, breakpoints.lg, 768, 'desktop'),
        xl: vp('Desktop · 1440', 1440, 900, 'desktop'),
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          '01 Overview', ['Introdução', 'Arquitetura', 'Guia de uso', 'Índice de auditoria'],
          '02 Foundations', '03 Design Tokens', ['Inventário', 'Nomenclatura', 'Aliases', 'Temas e modos', 'Dependências'],
          '04 Components', ['Inventário'], '05 Patterns', '06 Layouts & Templates', ['Mapa de templates'],
          '07 Page Storyboard', ['Mapa de rotas', 'Matriz'], '08 Responsive Design', '09 Accessibility', '10 Interaction & Motion', '11 Content Guidelines', '12 Governance',
        ],
      },
    },
  },
  decorators: [
    (Story, { globals }) => {
      const theme = String(globals.theme);
      const density = String(globals.density);
      applyGlobals(theme, density);
      useEffect(() => applyGlobals(theme, density), [theme, density]);
      return <ToastProvider><Story /></ToastProvider>;
    },
  ],
};
export default preview;
