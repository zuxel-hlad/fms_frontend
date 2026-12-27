import type { AxiosRequestConfig } from 'axios';

import type { ExtraIngredient, ExtraIngredientValues } from '@/entities/extra-ingredient/model/types';
import { apiRequest, interceptedApiRequest } from '@/shared/api';

export const getExtraIngredients = (): Promise<ExtraIngredient[]> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/extra-ingredient/find-all',
  };

  return apiRequest<ExtraIngredient[]>(config);
};

export const createExtraIngredient = (data: ExtraIngredientValues): Promise<ExtraIngredient> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/extra-ingredient/create',
    data,
  };

  return interceptedApiRequest<ExtraIngredient>(config);
};

export const updateExtraIngredient = (id: number, data: ExtraIngredientValues): Promise<ExtraIngredient> => {
  const config: AxiosRequestConfig = {
    method: 'PUT',
    url: `/extra-ingredient/update/${id}`,
    data,
  };

  return interceptedApiRequest<ExtraIngredient>(config);
};

export const deleteExtraIngredient = (id: number): Promise<void> => {
  const config: AxiosRequestConfig = {
    method: 'DELETE',
    url: `/extra-ingredient/delete/${id}`,
  };

  return interceptedApiRequest<void>(config);
};
