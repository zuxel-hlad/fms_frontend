import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { deletePizza } from '@/entities/pizza/api/pizza-api';
import { usePizzaResult } from '@/entities/pizza/hooks/use-pizza-result';

interface DeletePizzaState {
  isDeleting: boolean;
  deleteById: (id: number) => void;
}

export function useDeletePizza(onFinish: () => void): DeletePizzaState {
  const t = useTranslations<'pizza'>('pizza');
  const { finishWithSuccess, handleRequestError } = usePizzaResult(onFinish);

  const { isPending: isDeleting, mutate: deleteById } = useMutation<void, Error, number>({
    mutationFn: deletePizza,
    onSuccess: () => finishWithSuccess(t('deleted')),
    onError: handleRequestError,
  });

  return { isDeleting, deleteById };
}
