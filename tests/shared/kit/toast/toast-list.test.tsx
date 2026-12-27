import { Toast } from '@base-ui/react/toast';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { showErrorToast, showSuccessToast } from '@/shared/kit';
import { toastManager } from '@/shared/kit/toast/show-toast';
import { ToastList } from '@/shared/kit/toast/toast-list';

const renderList = (): void => {
  render(
    <I18nProvider>
      <Toast.Provider toastManager={toastManager}>
        <Toast.Viewport>
          <ToastList />
        </Toast.Viewport>
      </Toast.Provider>
    </I18nProvider>,
  );
};

test('tells a success from an error', () => {
  renderList();

  act(() => void showSuccessToast('Зміни збережено'));
  act(() => void showErrorToast('Щось пішло не так'));

  const success = screen.getByRole('dialog', { hidden: true });
  const error = screen.getByRole('alertdialog', { hidden: true });

  expect(success).toHaveTextContent('Зміни збережено');
  expect(success.querySelector('.text-success')).toBeInTheDocument();
  expect(error).toHaveTextContent('Щось пішло не так');
  expect(error.querySelector('.text-destructive')).toBeInTheDocument();
});

test('closes a toast', async () => {
  renderList();
  act(() => void showSuccessToast('Зміни збережено'));

  await userEvent.click(screen.getByLabelText('Закрити'));

  await waitFor(() => expect(screen.queryByText('Зміни збережено')).not.toBeInTheDocument());
});
