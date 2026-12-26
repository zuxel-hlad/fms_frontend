import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { OtpInput } from '@/shared/kit';

const onChange = vi.fn<(value: string) => void>();

const renderInput = (): void => {
  render(
    <I18nProvider>
      <OtpInput
        label="Код"
        length={6}
        value=""
        onChange={onChange}
      />
    </I18nProvider>,
  );
};

afterEach(() => onChange.mockReset());

test('has a cell for every digit', () => {
  renderInput();

  expect(screen.getByRole('group', { name: 'Код' })).toBeInTheDocument();
  expect(screen.getAllByRole('textbox')).toHaveLength(6);
  expect(screen.getByRole('textbox', { name: 'Код' })).toHaveAttribute('autocomplete', 'one-time-code');
});

test('keeps only the digits of a pasted code', async () => {
  renderInput();

  await userEvent.click(screen.getByRole('textbox', { name: 'Код' }));
  await userEvent.paste('3 9 0\t7-2 4');

  expect(onChange).toHaveBeenLastCalledWith('390724', expect.anything());
});
