import {
  createExtraIngredient,
  deleteExtraIngredient,
  getExtraIngredients,
  updateExtraIngredient,
} from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { apiRequest, interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn(), interceptedApiRequest: vi.fn() }));

const values = { nameUa: 'Бекон', nameEn: 'Bacon', calories: 160, price: 45 };

test('loads the public list without a token', async () => {
  vi.mocked(apiRequest).mockResolvedValue([]);

  await expect(getExtraIngredients()).resolves.toEqual([]);
  expect(apiRequest).toHaveBeenCalledWith({ method: 'GET', url: '/extra-ingredient/find-all' });
  expect(interceptedApiRequest).not.toHaveBeenCalled();
});

test('creates, updates and deletes with a token', async () => {
  await createExtraIngredient(values);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({
    method: 'POST',
    url: '/extra-ingredient/create',
    data: values,
  });

  await updateExtraIngredient(7, values);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({
    method: 'PUT',
    url: '/extra-ingredient/update/7',
    data: values,
  });

  await deleteExtraIngredient(7);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'DELETE', url: '/extra-ingredient/delete/7' });
});
