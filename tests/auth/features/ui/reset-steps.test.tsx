import { render, screen } from '@testing-library/react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { ResetStep } from '@/entities/auth';
import { ResetSteps } from '@/features/auth';

test('marks the current step', () => {
  render(
    <I18nProvider>
      <ResetSteps current={ResetStep.CODE} />
    </I18nProvider>,
  );

  const steps = screen.getAllByRole('listitem');

  expect(steps.map((step) => step.textContent)).toEqual(['1. Email', '2. Код', '3. Новий пароль']);
  expect(steps[1]).toHaveAttribute('aria-current', 'step');
  expect(steps[0]).not.toHaveAttribute('aria-current');
});
