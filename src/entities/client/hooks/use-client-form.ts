import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { getPasswordStrength, PASSWORD_MIN_LENGTH, type PasswordStrengthLevel } from '@/entities/auth/@x/client';
import { createClient, updateClient } from '@/entities/client/api/client-api';
import { CLIENTS_QUERY_KEY } from '@/entities/client/hooks/use-clients';
import { getClientChanges } from '@/entities/client/lib/get-client-changes';
import { getRejectedClientField } from '@/entities/client/lib/get-rejected-client-field';
import { getEditedClientSchema, newClientSchema } from '@/entities/client/model/schema';
import type { Client, ClientFormValues } from '@/entities/client/model/types';
import { isConflictError } from '@/shared/api';
import { useFieldError } from '@/shared/i18n';
import { useRequestResult } from '@/shared/lib/use-request-result';

export const SAVE_CLIENT_MUTATION_KEY = 'saveClient';

interface ClientFormState {
  register: UseFormRegister<ClientFormValues>;
  errors: Partial<Record<keyof ClientFormValues, string>>;
  passwordStrength: PasswordStrengthLevel;
  passwordLength: number;
  isUnchanged: boolean;
  isSaving: boolean;
  onSubmit: () => Promise<void>;
}

const getFormValues = (client?: Client): ClientFormValues => ({
  username: client?.username ?? '',
  email: client?.email ?? '',
  phone: client?.phone ?? '',
  bonuses: client?.bonuses ?? 0,
  password: '',
});

export function useClientForm(client: Client | undefined, onFinish: () => void): ClientFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { finishWithSuccess, finishWithError, handleRequestError } = useRequestResult(
    CLIENTS_QUERY_KEY,
    t('client.missing'),
    onFinish,
  );
  const { register, handleSubmit, formState, control, setError } = useForm<ClientFormValues>({
    resolver: zodResolver(client ? getEditedClientSchema(client.bonuses) : newClientSchema),
    defaultValues: getFormValues(client),
  });
  const password = useWatch<ClientFormValues, 'password'>({ control, name: 'password' });
  const { dirtyFields, isDirty } = formState;

  const successKey = client ? 'common.changesSaved' : 'client.created';

  const saveClient = (values: ClientFormValues): Promise<Client> => {
    if (client) return updateClient(client.id, getClientChanges(client, values, dirtyFields));

    const { username, email, phone, password: newPassword } = values;

    return createClient({ username, email, phone, password: newPassword });
  };

  const handleSaveError = async (error: Error): Promise<void> => {
    const field = getRejectedClientField(error);

    if (field) {
      setError(field.name, { message: field.message }, { shouldFocus: true });
    } else if (isConflictError(error)) {
      await finishWithError(t('client.bonusesChanged'));
    } else {
      await handleRequestError(error);
    }
  };

  const { isPending: isSaving, mutate } = useMutation<Client, Error, ClientFormValues>({
    mutationKey: [SAVE_CLIENT_MUTATION_KEY],
    mutationFn: saveClient,
    onSuccess: () => finishWithSuccess(t(successKey)),
    onError: handleSaveError,
  });

  const errors: ClientFormState['errors'] = {
    username: getFieldError(formState.errors.username?.message),
    email: getFieldError(formState.errors.email?.message),
    phone: getFieldError(formState.errors.phone?.message),
    bonuses: getFieldError(formState.errors.bonuses?.message),
    password: getFieldError(formState.errors.password?.message),
  };

  const passwordStrength = getPasswordStrength(password);

  const passwordLength = password.length;

  const isUnchanged = !isDirty;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, passwordStrength, passwordLength, isUnchanged, isSaving, onSubmit };
}
