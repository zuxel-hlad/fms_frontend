import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mail } from 'lucide-react';

import { FormField } from '@/shared/kit';

test('connects the label, the action and the input', () => {
  render(
    <FormField
      label="Email"
      icon={Mail}
      labelAction={<a href="/help">Допомога</a>}
      trailing={<button type="button">Дія</button>}
    />,
  );

  const input = screen.getByRole('textbox', { name: 'Email' });

  expect(input).toHaveAttribute('aria-invalid', 'false');
  expect(input).not.toHaveAccessibleDescription();
  expect(screen.getByRole('link', { name: 'Допомога' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Дія' })).toBeInTheDocument();
});

test('marks the input invalid and describes it with the error', () => {
  render(
    <FormField
      label="Email"
      icon={Mail}
      error="Некоректний email"
    />,
  );

  const input = screen.getByRole('textbox', { name: 'Email' });

  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Некоректний email');
});

test('focuses the input before the label action', async () => {
  render(
    <FormField
      label="Email"
      icon={Mail}
      labelAction={<a href="/help">Допомога</a>}
    />,
  );

  await userEvent.tab();
  expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();

  await userEvent.tab();
  expect(screen.getByRole('link', { name: 'Допомога' })).toHaveFocus();
});

test('shows the hint only while there is no error', () => {
  const { rerender } = render(
    <FormField
      label="Email"
      icon={Mail}
      hint="Підказка"
    />,
  );

  expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription('Підказка');

  rerender(
    <FormField
      label="Email"
      icon={Mail}
      hint="Підказка"
      error="Некоректний email"
    />,
  );

  expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription('Некоректний email');
});

test('works without an icon', () => {
  const { container } = render(<FormField label="Email" />);

  expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  expect(container.querySelector('svg')).not.toBeInTheDocument();
});

test('keeps the name of the input when the label is hidden', () => {
  render(
    <FormField
      isLabelHidden
      label="Email"
    />,
  );

  expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  expect(screen.getByText('Email')).toHaveClass('sr-only');
});
