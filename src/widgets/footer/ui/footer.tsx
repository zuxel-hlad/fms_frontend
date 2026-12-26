import type { JSX } from 'react';

import { FooterContacts } from './footer-contacts';
import { FooterLegal } from './footer-legal';
import { FooterNav } from './footer-nav';

export function Footer(): JSX.Element {
  return (
    <footer className="hidden border-t bg-card lg:block">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-8 py-7 text-sm text-subtle-foreground 2xl:max-w-384 2xl:px-12">
        <div className="flex items-center gap-8">
          <span className="text-base font-bold text-foreground">HotBox</span>
          <div className="flex flex-1 justify-between gap-8">
            <FooterNav />
            <FooterContacts />
          </div>
        </div>
        <FooterLegal />
      </div>
    </footer>
  );
}
