import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { Messages } from 'use-intl';

export interface PageHandle {
  titleKey: `${keyof Messages['router']}.title`;
}

export interface AdminRoute {
  path: string;
  Component: ComponentType;
  handle: PageHandle & { Icon: LucideIcon };
}
