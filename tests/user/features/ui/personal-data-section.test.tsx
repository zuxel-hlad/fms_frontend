import { render, screen } from '@testing-library/react';
import { admin } from '@tests/session';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { PersonalDataSection } from '@/features/user/ui/personal-data-section';

test('fills the fields with the account and lets every one be edited', () => {
  render(
    <I18nProvider>
      <PersonalDataSection user={admin} />
    </I18nProvider>,
  );

  expect(screen.getByLabelText('Email')).toHaveValue('admin@hotbox.test');
  expect(screen.getByLabelText('Ім’я')).toHaveValue('Марія');
  expect(screen.getByLabelText('Прізвище')).toHaveValue('Савчук');
  expect(screen.getByLabelText('Телефон')).toHaveValue('+380503216587');
  screen.getAllByRole('textbox').forEach((field) => expect(field).not.toHaveAttribute('readonly'));
  expect(screen.getByRole('button', { name: 'Скасувати' })).toHaveAttribute('type', 'button');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toHaveAttribute('type', 'button');
});
