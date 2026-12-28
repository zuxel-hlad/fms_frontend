import { render, screen } from '@testing-library/react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { PasswordStrengthLevel } from '@/entities/auth';
import { PasswordStrength } from '@/features/auth/ui/password-strength';

const countFilledSegments = (container: HTMLElement): number =>
  container.querySelectorAll('.bg-destructive, .bg-warning-line, .bg-success').length;

test.each([
  [PasswordStrengthLevel.WEAK, 'Надійність: слабкий · 6 з 8 символів'],
  [PasswordStrengthLevel.FAIR, 'Надійність: середній'],
  [PasswordStrengthLevel.GOOD, 'Надійність: добрий'],
  [PasswordStrengthLevel.STRONG, 'Надійність: надійний'],
])('names level %i and fills as many segments', (level, text) => {
  const { container } = render(
    <I18nProvider>
      <PasswordStrength
        level={level}
        length={6}
      />
    </I18nProvider>,
  );

  expect(screen.getByText(text)).toHaveAttribute('aria-live', 'polite');
  expect(countFilledSegments(container)).toBe(level);
});

test('says nothing about an empty password', () => {
  const { container } = render(
    <I18nProvider>
      <PasswordStrength
        level={PasswordStrengthLevel.EMPTY}
        length={0}
      />
    </I18nProvider>,
  );

  expect(screen.queryByText(/Надійність/)).not.toBeInTheDocument();
  expect(countFilledSegments(container)).toBe(0);
});
