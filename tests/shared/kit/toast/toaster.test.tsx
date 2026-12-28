import { act, render, screen } from '@testing-library/react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { showSuccessToast, Toaster } from '@/shared/kit';

test('shows a toast that was requested outside React', async () => {
  render(
    <I18nProvider>
      <Toaster />
    </I18nProvider>,
  );

  expect(screen.getByRole('region', { name: 'Сповіщення' })).toBeInTheDocument();
  expect(screen.queryByText('Зміни збережено')).not.toBeInTheDocument();

  act(() => void showSuccessToast('Зміни збережено'));

  expect(await screen.findByText('Зміни збережено')).toBeInTheDocument();
});
