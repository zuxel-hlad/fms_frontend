import type { LucideIcon } from 'lucide-react';
import type { JSX, ReactNode } from 'react';

import { SectionCard } from '@/shared/kit';

interface ExtraIngredientsMessageProps {
  Icon: LucideIcon;
  title: string;
  text?: string;
  children: ReactNode;
}

export function ExtraIngredientsMessage({ Icon, title, text, children }: ExtraIngredientsMessageProps): JSX.Element {
  return (
    <SectionCard className="flex flex-col items-center gap-4 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-xl bg-accent text-accent-foreground"
      >
        <Icon className="size-6.5" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        {text && <p className="text-[15px] text-subtle-foreground">{text}</p>}
      </div>
      {children}
    </SectionCard>
  );
}
