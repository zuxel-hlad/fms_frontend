import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { updatePersonalData } from '@/entities/user/api/user-api';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user/hooks/use-auth-user';
import { getRejectedField } from '@/entities/user/lib/get-rejected-field';
import { personalDataSchema } from '@/entities/user/model/schema';
import type { AuthUser, PersonalDataValues } from '@/entities/user/model/types';
import { getRefreshToken } from '@/shared/api';
import { useFieldError } from '@/shared/i18n';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

interface PersonalDataFormState {
  register: UseFormRegister<PersonalDataValues>;
  errors: Partial<Record<keyof PersonalDataValues, string>>;
  isUnchanged: boolean;
  isSaving: boolean;
  cancelChanges: () => void;
  onSubmit: () => Promise<void>;
}

const getPersonalData = ({ email, firstName, lastName, phone }: AuthUser): PersonalDataValues => ({
  email,
  firstName,
  lastName,
  phone,
});

export function usePersonalDataForm(user: AuthUser): PersonalDataFormState {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const { getFieldError } = useFieldError();
  const { register, handleSubmit, formState, reset, setError } = useForm<PersonalDataValues>({
    resolver: zodResolver(personalDataSchema),
    values: getPersonalData(user),
    resetOptions: { keepDirtyValues: true },
  });

  const discardTyped = (values?: PersonalDataValues): void => reset(values, { keepDirtyValues: false });

  const savePersonalData = (values: PersonalDataValues): Promise<AuthUser> => updatePersonalData(user.id, values);

  const updateCachedUser = async (savedUser: AuthUser): Promise<void> => {
    await queryClient.cancelQueries({ queryKey: [LOGGED_IN_USER_QUERY_KEY] });
    queryClient.setQueryData<AuthUser>([LOGGED_IN_USER_QUERY_KEY], savedUser);
  };

  const handleSaved = async (savedUser: AuthUser): Promise<void> => {
    await updateCachedUser(savedUser);
    discardTyped(getPersonalData(savedUser));
    showSuccessToast(t('common.changesSaved'));
  };

  const handleSaveError = (error: Error): void => {
    const field = getRejectedField(error);
    const isSessionActive = Boolean(getRefreshToken());

    if (field) {
      setError(field.name, { message: field.message }, { shouldFocus: true });
    } else if (isSessionActive) {
      showErrorToast(t('common.unknownError'));
    }
  };

  const { isPending: isSaving, mutate } = useMutation<AuthUser, Error, PersonalDataValues>({
    mutationFn: savePersonalData,
    onSuccess: handleSaved,
    onError: handleSaveError,
  });

  const errors: PersonalDataFormState['errors'] = {
    email: getFieldError(formState.errors.email?.message),
    firstName: getFieldError(formState.errors.firstName?.message),
    lastName: getFieldError(formState.errors.lastName?.message),
    phone: getFieldError(formState.errors.phone?.message),
  };

  const isUnchanged = !formState.isDirty;

  const cancelChanges = (): void => discardTyped();

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, isUnchanged, isSaving, cancelChanges, onSubmit };
}
