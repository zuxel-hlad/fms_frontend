import type { Client, ClientChanges, ClientValues } from '@/entities/client/model/types';

type ChangedFields = Partial<Record<keyof ClientValues, boolean>>;

export const getClientChanges = (client: Client, values: ClientValues, changedFields: ChangedFields): ClientChanges => {
  const isChanged = ([name]: [string, unknown]): boolean => Boolean(changedFields[name as keyof ClientValues]);
  const changes: ClientChanges = Object.fromEntries(Object.entries(values).filter(isChanged));

  return changedFields.bonuses ? { ...changes, expectedBonuses: client.bonuses } : changes;
};
