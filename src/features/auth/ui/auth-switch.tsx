import type { JSX } from 'react';
import { Link } from 'react-router';

interface AuthSwitchProps {
  question: string;
  linkLabel: string;
  to: string;
}

export function AuthSwitch({ question, linkLabel, to }: AuthSwitchProps): JSX.Element {
  return (
    <p className="text-center text-[15px] text-subtle-foreground">
      {question}{' '}
      <Link
        to={to}
        className="rounded-sm font-bold text-accent-foreground hover:text-foreground"
      >
        {linkLabel}
      </Link>
    </p>
  );
}
