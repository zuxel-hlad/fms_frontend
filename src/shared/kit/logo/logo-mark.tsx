import type { JSX } from 'react';

interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className }: LogoMarkProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="36"
        height="36"
        rx="10"
        className="fill-primary"
      />
      <path
        d="M9 13l9-5l9 5v10l-9 5l-9-5z"
        strokeWidth="2.2"
        strokeLinejoin="round"
        className="fill-none stroke-primary-foreground"
      />
      <path
        d="M18 13.5c2 1.6 3 3 3 4.6a3 3 0 0 1-6 0c0-1 .5-1.6 1-2.2c.2 .9 .7 1.3 1.2 1.4c-.2-1.6 0-2.7.8-3.8z"
        className="fill-primary-foreground"
      />
    </svg>
  );
}
