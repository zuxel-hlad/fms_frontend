import type { AuthUser } from '@/entities/user/model/types';

export const getInitials = ({ firstName, lastName }: AuthUser): string =>
  `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
