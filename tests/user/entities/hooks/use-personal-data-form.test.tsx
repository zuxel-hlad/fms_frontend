import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { admin, signIn } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import type { JSX } from 'react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { type AuthUser, LOGGED_IN_USER_QUERY_KEY, usePersonalDataForm } from '@/entities/user';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(), updatePersonalData: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const FIELDS = ['email', 'firstName', 'lastName', 'phone'] as const;

const USER_QUERY = { queryKey: [LOGGED_IN_USER_QUERY_KEY] };

function Harness(): JSX.Element {
  const { register, errors, isUnchanged, cancelChanges, onSubmit } = usePersonalDataForm(admin);

  return (
    <form
      noValidate
      onSubmit={onSubmit}
    >
      {FIELDS.map((field) => (
        <div key={field}>
          <input
            aria-label={field}
            {...register(field)}
          />
          <span data-testid={`${field}-error`}>{errors[field]}</span>
        </div>
      ))}
      <button
        type="submit"
        disabled={isUnchanged}
      >
        save
      </button>
      <button
        type="button"
        onClick={cancelChanges}
      >
        cancel
      </button>
    </form>
  );
}

const renderHarness = (): QueryClient => {
  const client = new QueryClient();
  client.setQueryData<AuthUser>(USER_QUERY.queryKey, admin);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <Harness />
      </QueryClientProvider>
    </I18nProvider>,
  );

  return client;
};

const change = async (field: (typeof FIELDS)[number], value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(field));
  await userEvent.type(screen.getByLabelText(field), value);
};

const save = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'save' }));

const cancel = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'cancel' }));

const rejectWith = (status: number, message: string | string[]): void => {
  vi.mocked(updatePersonalData).mockRejectedValue(
    new AxiosError('rejected', undefined, undefined, undefined, { status, data: { message } } as AxiosResponse),
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('is unchanged until a value differs from the saved one', async () => {
  renderHarness();
  const button = screen.getByRole('button', { name: 'save' });

  expect(button).toBeDisabled();

  await change('firstName', 'Олена');
  expect(button).toBeEnabled();

  await change('firstName', admin.firstName);
  expect(button).toBeDisabled();
});

test('sends four cleaned fields and shows the answer everywhere', async () => {
  const saved = { ...admin, firstName: 'Олена', phone: '+380501234567' };
  vi.mocked(updatePersonalData).mockResolvedValue(saved);
  const client = renderHarness();

  await change('firstName', ' Олена ');
  await change('phone', '+380 (50) 123-45-67');
  await save();

  await waitFor(() => expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено'));
  expect(updatePersonalData).toHaveBeenCalledExactlyOnceWith(admin.id, {
    email: admin.email,
    firstName: 'Олена',
    lastName: admin.lastName,
    phone: '+380501234567',
  });
  expect(client.getQueryData(USER_QUERY.queryKey)).toEqual(saved);
  expect(screen.getByLabelText('phone')).toHaveValue('+380501234567');
  expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
});

test('is not overwritten by an older account that arrives later', async () => {
  const saved = { ...admin, firstName: 'Олена' };
  vi.mocked(updatePersonalData).mockResolvedValue(saved);
  const client = renderHarness();
  let answerWithStaleUser = (): void => {};
  const staleAnswer = new Promise<AuthUser>((resolve) => {
    answerWithStaleUser = () => resolve(admin);
  });
  const staleRequest = client
    .fetchQuery({ ...USER_QUERY, queryFn: () => staleAnswer, staleTime: 0 })
    .catch(() => undefined);

  await change('firstName', 'Олена');
  await save();
  await waitFor(() => expect(showSuccessToast).toHaveBeenCalled());
  answerWithStaleUser();
  await staleRequest;
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(client.getQueryData(USER_QUERY.queryKey)).toEqual(saved);
});

test('sends nothing while a field is invalid', async () => {
  renderHarness();

  await userEvent.clear(screen.getByLabelText('lastName'));
  await save();

  await waitFor(() => expect(screen.getByTestId('lastName-error')).toHaveTextContent('Введіть прізвище'));
  expect(updatePersonalData).not.toHaveBeenCalled();
});

test.each([
  [422, 'Email has been taken', 'email', 'taken@hotbox.test', 'Цей email вже зайнятий'],
  [400, ['phone must be a valid phone number'], 'phone', '+12345678', 'Некоректний телефон'],
] as const)('shows a %i answer under its field', async (status, message, field, value, text) => {
  rejectWith(status, typeof message === 'string' ? message : [...message]);
  renderHarness();

  await change(field, value);
  await save();

  await waitFor(() => expect(screen.getByTestId(`${field}-error`)).toHaveTextContent(text));
  expect(screen.getByLabelText(field)).toHaveFocus();
  expect(showErrorToast).not.toHaveBeenCalled();

  await cancel();

  expect(screen.getByTestId(`${field}-error`)).toBeEmptyDOMElement();
  expect(screen.getByLabelText(field)).toHaveValue(admin[field]);
});

test('explains any other failure and keeps what was typed', async () => {
  rejectWith(500, 'Internal server error');
  const client = renderHarness();

  await change('firstName', 'Олена');
  await save();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Щось пішло не так'));
  expect(screen.getByLabelText('firstName')).toHaveValue('Олена');
  expect(screen.getByRole('button', { name: 'save' })).toBeEnabled();
  expect(client.getQueryData(USER_QUERY.queryKey)).toEqual(admin);
});

test('leaves an ended session to its own page', async () => {
  vi.mocked(updatePersonalData).mockImplementation(() => {
    removeTokens();
    return Promise.reject(new Error('Not authorized'));
  });
  const client = renderHarness();

  await change('firstName', 'Олена');
  await save();

  await waitFor(() => expect(client.getMutationCache().getAll()[0]?.state.status).toBe('error'));
  expect(showErrorToast).not.toHaveBeenCalled();
});

test('cancel returns to the last saved values', async () => {
  vi.mocked(updatePersonalData).mockResolvedValue({ ...admin, firstName: 'Олена' });
  renderHarness();

  await change('firstName', 'Олена');
  await save();
  await waitFor(() => expect(showSuccessToast).toHaveBeenCalled());
  await change('firstName', 'Ірина');
  await cancel();

  expect(screen.getByLabelText('firstName')).toHaveValue('Олена');
});
