import { useNavigate } from 'react-router';

import { useSessionStore } from './session-store';

interface LogoutState {
  isAuthenticated: boolean;
  logout: () => void;
}

export function useLogout(): LogoutState {
  const navigate = useNavigate();
  const isAuthenticated = useSessionStore<boolean>((state) => state.isAuthenticated);
  const signOut = useSessionStore<() => void>((state) => state.signOut);

  const logout = (): void => {
    signOut();
    void navigate('/login');
  };

  return { isAuthenticated, logout };
}
