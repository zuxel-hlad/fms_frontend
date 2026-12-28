import type { JSX } from 'react';

import { useAuthUser } from '@/entities/user';
import { LogoutButton, SecuritySection } from '@/features/auth';
import { PersonalDataSection, ProfileCard } from '@/features/user';

export function ProfilePage(): JSX.Element {
  const { user } = useAuthUser();

  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      {user && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[20rem_minmax(0,1fr)] 2xl:grid-cols-[26rem_minmax(0,1fr)] 2xl:gap-5">
          <ProfileCard user={user}>
            <LogoutButton />
          </ProfileCard>
          <div className="flex flex-col gap-4 2xl:gap-5">
            <PersonalDataSection user={user} />
            <SecuritySection />
          </div>
        </div>
      )}
    </main>
  );
}
