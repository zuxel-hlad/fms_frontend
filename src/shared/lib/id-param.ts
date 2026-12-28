const RECORD_ID = /^[1-9]\d{0,8}$/;

export const getIdParam = (searchParams: URLSearchParams, name: string): string => {
  const id = searchParams.get(name) ?? '';

  return RECORD_ID.test(id) ? id : '';
};
