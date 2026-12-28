import { getPasswordStrength } from '@/entities/auth/model/password-strength';
import { PasswordStrengthLevel } from '@/entities/auth/model/types';

test.each([
  ['', PasswordStrengthLevel.EMPTY],
  ['Ab1!xyz', PasswordStrengthLevel.WEAK],
  ['abcdefgh', PasswordStrengthLevel.FAIR],
  ['abcdefg1', PasswordStrengthLevel.GOOD],
  ['пароль12', PasswordStrengthLevel.GOOD],
  ['abcdefg!', PasswordStrengthLevel.GOOD],
  ['abcdefghijk', PasswordStrengthLevel.FAIR],
  ['abcdefghijkl', PasswordStrengthLevel.GOOD],
  ['abcdef1!', PasswordStrengthLevel.STRONG],
  ['abcdefghijk1', PasswordStrengthLevel.STRONG],
])('rates "%s" as level %i', (password, level) => {
  expect(getPasswordStrength(password)).toBe(level);
});
