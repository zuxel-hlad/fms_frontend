import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { updateClient } from '@/entities/client/api/client-api';
import { CLIENTS_QUERY_KEY } from '@/entities/client/hooks/use-clients';
import { getClientChanges } from '@/entities/client/lib/get-client-changes';
import { getRejectedClientField } from '@/entities/client/lib/get-rejected-client-field';
import { clientSchema } from '@/entities/client/model/schema';
import type { Client, ClientChanges, ClientValues } from '@/entities/client/model/types';
import { isConflictError } from '@/shared/api';
import { useFieldError } from '@/shared/i18n';
import { useRequestResult } from '@/shared/lib/use-request-result';

export const SAVE_CLIENT_MUTATION_KEY = 'saveClient';

interface ClientFormState {
  register: UseFormRegister<ClientValues>;
  errors: Partial<Record<keyof ClientValues, string>>;
  isUnchanged: boolean;
  isSaving: boolean;
  onSubmit: () => Promise<void>;
}

export function useClientForm(client: Client, onFinish: () => void): ClientFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError();
  const { finishWithSuccess, finishWithError, handleRequestError } = useRequestResult(
    CLIENTS_QUERY_KEY,
    t('client.missing'),
    onFinish,
  );
  const { id, username, email, phone, bonuses } = client;
  const { register, handleSubmit, formState, setError } = useForm<ClientValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: { username, email, phone, bonuses },
  });
  const { dirtyFields, isDirty } = formState;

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

  const { isPending: isSaving, mutate } = useMutation<Client, Error, ClientChanges>({
    mutationKey: [SAVE_CLIENT_MUTATION_KEY],
    mutationFn: (changes) => updateClient(id, changes),
    onSuccess: () => finishWithSuccess(t('common.changesSaved')),
    onError: handleSaveError,
  });

  const errors: ClientFormState['errors'] = {
    username: getFieldError(formState.errors.username?.message),
    email: getFieldError(formState.errors.email?.message),
    phone: getFieldError(formState.errors.phone?.message),
    bonuses: getFieldError(formState.errors.bonuses?.message),
  };

  const isUnchanged = !isDirty;

  const onSubmit = handleSubmit((values) => mutate(getClientChanges(client, values, dirtyFields)));

  return { register, errors, isUnchanged, isSaving, onSubmit };
}
