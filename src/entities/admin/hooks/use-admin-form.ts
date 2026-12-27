import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { useAdminResult } from '@/entities/admin/hooks/use-admin-result';
import { SAVE_ADMIN_MUTATION_KEY } from '@/entities/admin/hooks/use-admin-saving';
import { editedAdminSchema } from '@/entities/admin/model/schema';
import type { Admin, AdminFormValues } from '@/entities/admin/model/types';
import {
  getPasswordStrength,
  PASSWORD_MIN_LENGTH,
  type PasswordStrengthLevel,
  registerAdmin,
  registerSchema,
} from '@/entities/auth/@x/admin';
import { getRejectedField, updatePersonalData } from '@/entities/user/@x/admin';
import { useFieldError } from '@/shared/i18n';

interface AdminFormState {
  register: UseFormRegister<AdminFormValues>;
  errors: Partial<Record<keyof AdminFormValues, string>>;
  passwordStrength: PasswordStrengthLevel;
  passwordLength: number;
  isUnchanged: boolean;
  isSaving: boolean;
  onSubmit: () => Promise<void>;
}

const getFormValues = (admin?: Admin): AdminFormValues => ({
  firstName: admin?.firstName ?? '',
  lastName: admin?.lastName ?? '',
  email: admin?.email ?? '',
  phone: admin?.phone ?? '',
  password: '',
});

export function useAdminForm(admin: Admin | undefined, onFinish: () => void): AdminFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { finishWithSuccess, handleRequestError } = useAdminResult(onFinish);
  const { register, handleSubmit, formState, control, setError } = useForm<AdminFormValues>({
    resolver: zodResolver(admin ? editedAdminSchema : registerSchema),
    defaultValues: getFormValues(admin),
  });
  const password = useWatch<AdminFormValues, 'password'>({ control, name: 'password' });

  const successKey = admin ? 'common.changesSaved' : 'admin.created';

  const saveAdmin = async ({ password: newPassword, ...personalData }: AdminFormValues): Promise<void> => {
    if (admin) {
      await updatePersonalData(admin.id, personalData);
    } else {
      await registerAdmin({ ...personalData, password: newPassword });
    }
  };

  const handleSaveError = async (error: Error): Promise<void> => {
    const field = getRejectedField(error);

    if (field) {
      setError(field.name, { message: field.message }, { shouldFocus: true });
    } else {
      await handleRequestError(error);
    }
  };

  const { isPending: isSaving, mutate } = useMutation<void, Error, AdminFormValues>({
    mutationKey: [SAVE_ADMIN_MUTATION_KEY],
    mutationFn: saveAdmin,
    onSuccess: () => finishWithSuccess(t(successKey)),
    onError: handleSaveError,
  });

  const errors: AdminFormState['errors'] = {
    firstName: getFieldError(formState.errors.firstName?.message),
    lastName: getFieldError(formState.errors.lastName?.message),
    email: getFieldError(formState.errors.email?.message),
    phone: getFieldError(formState.errors.phone?.message),
    password: getFieldError(formState.errors.password?.message),
  };

  const passwordStrength = getPasswordStrength(password);

  const passwordLength = password.length;

  const isUnchanged = !formState.isDirty;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, passwordStrength, passwordLength, isUnchanged, isSaving, onSubmit };
}
