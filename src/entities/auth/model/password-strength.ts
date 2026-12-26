import { PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import { PasswordStrengthLevel } from '@/entities/auth/model/types';

const LONG_PASSWORD_LENGTH = 12;

const hasLettersAndDigits = (password: string): boolean => /\p{L}/u.test(password) && /\d/.test(password);

const hasSymbolOrIsLong = (password: string): boolean =>
  /[^\p{L}\d\s]/u.test(password) || password.length >= LONG_PASSWORD_LENGTH;

export const getPasswordStrength = (password: string): PasswordStrengthLevel => {
  if (!password) return PasswordStrengthLevel.EMPTY;
  if (password.length < PASSWORD_MIN_LENGTH) return PasswordStrengthLevel.WEAK;

  return PasswordStrengthLevel.FAIR + Number(hasLettersAndDigits(password)) + Number(hasSymbolOrIsLong(password));
};
