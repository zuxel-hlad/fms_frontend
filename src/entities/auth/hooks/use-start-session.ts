import { useNavigate } from 'react-router';

import type { AuthTokens } from '@/entities/auth/api/auth-api';
import { saveToken } from '@/shared/api';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

interface StartSessionState {
  startSession: (tokens: AuthTokens) => void | Promise<void>;
}

export function useStartSession(): StartSessionState {
  const navigate = useNavigate();

  const startSession = ({ access, refresh }: AuthTokens): void | Promise<void> => {
    saveToken(ACCESS_TOKEN, access);
    saveToken(REFRESH_TOKEN, refresh);

    return navigate('/');
  };

  return { startSession };
}
