import { useLocation, useNavigation } from 'react-router';

/** `busy`: qualquer envio/navegação em curso. `reloading`: a mesma tela está recarregando (filtro, recarregar). */
export function usePending() {
  const navigation = useNavigation();
  const location = useLocation();
  return {
    busy: navigation.state !== 'idle',
    submitting: navigation.state === 'submitting',
    reloading: navigation.state === 'loading' && navigation.location?.pathname === location.pathname,
  };
}
