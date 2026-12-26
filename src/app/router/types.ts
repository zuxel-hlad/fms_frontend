import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { Messages } from 'use-intl';

export interface PageHandle {
  titleKey: `${keyof Messages['router']}.title`;
  Icon: LucideIcon;
}

export interface AdminRoute {
  path: string;
  Component: ComponentType;
  handle: PageHandle;
}
