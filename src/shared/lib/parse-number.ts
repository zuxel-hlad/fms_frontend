export const parseNumber = (value: string | number): number => (String(value).trim() ? Number(value) : NaN);
