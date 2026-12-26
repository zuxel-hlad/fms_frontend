import type { JSX } from 'react';

interface AuthAlertProps {
  message: string;
}

export function AuthAlert({ message }: AuthAlertProps): JSX.Element | null {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="text-center text-sm text-destructive"
    >
      {message}
    </p>
  );
}
