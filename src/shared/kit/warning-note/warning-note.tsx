import { cva, type VariantProps } from 'class-variance-authority';
import { TriangleAlert } from 'lucide-react';
import type { JSX, ReactNode } from 'react';

const warningNoteVariants = cva('flex bg-warning-soft', {
  variants: {
    size: {
      default: 'gap-2.5 rounded-lg px-3.5 py-3 text-[13px] [&_svg]:size-4.5',
      lg: 'gap-3 rounded-xl border border-warning-line px-4 py-3.5 text-sm [&_svg]:size-5.5',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

interface WarningNoteProps extends VariantProps<typeof warningNoteVariants> {
  children: ReactNode;
}

export function WarningNote({ size, children }: WarningNoteProps): JSX.Element {
  return (
    <p
      role="note"
      className={warningNoteVariants({ size })}
    >
      <TriangleAlert
        aria-hidden="true"
        className="shrink-0 text-warning"
      />
      <span>{children}</span>
    </p>
  );
}
