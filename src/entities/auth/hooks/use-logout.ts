import { useNavigate } from 'react-router';

import { removeTokens } from '@/shared/api';

interface LogoutState {
  logout: () => void;
}

export function useLogout(): LogoutState {
  const navigate = useNavigate();

  const logout = (): void => {
    removeTokens();
    void navigate('/login');
  };

  return { logout };
}
