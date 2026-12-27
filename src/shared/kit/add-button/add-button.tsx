import { Plus } from 'lucide-react';
import type { JSX, ReactNode, Ref } from 'react';

import { ActionButton } from '@/shared/kit/action-button';

interface AddButtonProps {
  ref: Ref<HTMLButtonElement>;
  onClick: () => void;
  children: ReactNode;
}

export function AddButton({ ref, onClick, children }: AddButtonProps): JSX.Element {
  return (
    <ActionButton
      ref={ref}
      className="h-11 gap-1.5 px-3.5 text-[15px]"
      onClick={onClick}
    >
      <Plus
        strokeWidth={2.5}
        className="size-4.5"
      />
      {children}
    </ActionButton>
  );
}
