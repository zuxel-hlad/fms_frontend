import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { admin } from '@tests/session';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { PersonalDataSection } from '@/features/user/ui/personal-data-section';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(), updatePersonalData: vi.fn() }));

const renderSection = (): void => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <PersonalDataSection user={admin} />
      </QueryClientProvider>
    </I18nProvider>,
  );
};

test('fills the fields with the account and lets every one be edited', () => {
  renderSection();

  expect(screen.getByLabelText('Email')).toHaveValue('admin@hotbox.test');
  expect(screen.getByLabelText('Ім’я')).toHaveValue('Марія');
  expect(screen.getByLabelText('Прізвище')).toHaveValue('Савчук');
  expect(screen.getByLabelText('Телефон')).toHaveValue('+380503216587');
  screen.getAllByRole('textbox').forEach((field) => expect(field).not.toHaveAttribute('readonly'));
});

test('has nothing to save or cancel until something changes', async () => {
  renderSection();

  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();

  await userEvent.type(screen.getByLabelText('Ім’я'), 'нна');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled();

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
  expect(screen.getByLabelText('Ім’я')).toHaveValue('Марія');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('shows the errors under their fields', async () => {
  renderSection();

  await userEvent.type(screen.getByLabelText('Email'), '@');
  await userEvent.clear(screen.getByLabelText('Ім’я'));
  await userEvent.clear(screen.getByLabelText('Прізвище'));
  await userEvent.clear(screen.getByLabelText('Телефон'));
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Некоректний email');
  expect(screen.getByLabelText('Ім’я')).toHaveAccessibleDescription('Введіть ім’я');
  expect(screen.getByLabelText('Прізвище')).toHaveAccessibleDescription('Введіть прізвище');
  expect(screen.getByLabelText('Телефон')).toHaveAccessibleDescription('Введіть телефон');
  expect(updatePersonalData).not.toHaveBeenCalled();
});

test('locks the form while saving and sends it once', async () => {
  vi.mocked(updatePersonalData).mockReturnValue(new Promise(() => {}));
  renderSection();

  await userEvent.type(screen.getByLabelText('Ім’я'), 'нна{Enter}');

  expect(await screen.findByRole('button', { name: 'Зберігаємо…' })).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  screen.getAllByRole('textbox').forEach((field) => expect(field).toHaveAttribute('readonly'));

  await userEvent.type(screen.getByLabelText('Ім’я'), '{Enter}');
  expect(updatePersonalData).toHaveBeenCalledOnce();
});
