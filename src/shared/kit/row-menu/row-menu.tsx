import { Ellipsis } from 'lucide-react';
import type { JSX, ReactNode } from 'react';

import { IconButton } from '@/shared/kit/icon-button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';

interface RowMenuProps {
  label: string;
  children: ReactNode;
}

export function RowMenu({ label, children }: RowMenuProps): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton
            variant="ghost"
            aria-label={label}
          />
        }
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-48 *:flex *:h-11 *:cursor-pointer *:gap-2.5 *:px-3 *:text-[15px]"
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
