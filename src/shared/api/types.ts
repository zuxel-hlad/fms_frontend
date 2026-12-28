export interface Token {
  token: string;
  expiresIn: number;
}

export interface PagedData<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
  prevPage: boolean;
  nextPage: boolean;
}
