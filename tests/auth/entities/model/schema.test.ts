import { loginSchema } from '@/entities/auth/model/schema';

const getMessages = (email: string, password: string): string[] =>
  loginSchema.safeParse({ email, password }).error?.issues.map((issue) => issue.message) ?? [];

test('requires both fields', () => {
  expect(getMessages('', '')).toEqual(['form.emailRequired', 'auth.passwordRequired']);
});

test('rejects a malformed email', () => {
  expect(getMessages('admin', 'secret-password')).toEqual(['form.emailInvalid']);
});

test('requires a password of at least 8 characters, as the backend does', () => {
  expect(getMessages('admin@hotbox.test', '1234567')).toEqual(['form.minLength']);
  expect(getMessages('admin@hotbox.test', '12345678')).toEqual([]);
});
