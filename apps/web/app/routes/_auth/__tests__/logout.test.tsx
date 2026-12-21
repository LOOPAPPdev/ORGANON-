// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import Logout, { loader, LOGOUT_ACTION } from '../logout';

afterEach(cleanup);

type User = Parameters<typeof loader>[0]['context']['user'];

describe('/logout', () => {
  it('sem sessão interativa redireciona para /login', () => {
    for (const user of [null, { email: 'token:x', mode: 'token' } as User]) {
      try {
        loader({ context: { user } });
        throw new Error('não redirecionou');
      } catch (e) {
        expect((e as Response).headers.get('Location')).toBe('/login');
      }
    }
  });

  it('confirma e posta para o endpoint do Worker', async () => {
    const Stub = createRoutesStub([
      { path: '/logout', Component: () => <Logout loaderData={{ email: 'admin@abap.local' }} />, loader: () => null },
    ]);
    const { container } = render(<Stub initialEntries={['/logout']} />);
    expect(await screen.findByText('Encerrar a sessão de admin@abap.local?')).toBeTruthy();
    expect((container.querySelector('form'))?.getAttribute('action')).toBe(LOGOUT_ACTION);
    expect((screen.getByRole('button', { name: 'Sair' }))?.getAttribute('type')).toBe('submit');
  });
});
