import type { z } from 'zod';

import type { clientSchema, newClientSchema } from '@/entities/client/model/schema';

export type ClientValues = z.infer<typeof clientSchema>;

export type ClientFormValues = z.infer<typeof newClientSchema>;

export type NewClient = Omit<ClientFormValues, 'bonuses'>;

export interface Client extends ClientValues {
  id: number;
}

export interface ClientChanges extends Partial<ClientValues> {
  expectedBonuses?: number;
}

export type ClientErrorKey =
  'form.firstNameRequired' | 'form.phoneInvalid' | 'form.nonNegativeInteger' | 'client.usernameTaken';

export interface ClientFilters {
  search: string;
}

export type ClientFilterParams = Partial<ClientFilters>;

export interface ClientListParams extends ClientFilterParams {
  page: number;
  pageSize: number;
}
