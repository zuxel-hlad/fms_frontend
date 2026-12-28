import {
  changePasswordSchema,
  loginSchema,
  newPasswordSchema,
  registerSchema,
  resetCodeSchema,
  resetEmailSchema,
} from '@/entities/auth/model/schema';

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

const admin = {
  email: 'admin@hotbox.test',
  password: '12345678',
  firstName: 'Андрій',
  lastName: 'Бондар',
  phone: '+380501234567',
};

const getRegisterMessages = (values: Partial<typeof admin>): string[] =>
  registerSchema.safeParse({ ...admin, ...values }).error?.issues.map((issue) => issue.message) ?? [];

test('requires the names and the phone of an administrator', () => {
  expect(getRegisterMessages({ firstName: '   ', lastName: '', phone: '' })).toEqual([
    'form.firstNameRequired',
    'form.lastNameRequired',
    'form.phoneRequired',
  ]);
});

test('cleans the names and the phone before they are sent', () => {
  expect(registerSchema.parse({ ...admin, firstName: ' Андрій ', phone: '+380 (50) 123-45-67' })).toEqual(admin);
});

test.each(['+12345678', '+123456789012345'])('accepts the phone %s of a boundary length', (phone) => {
  expect(getRegisterMessages({ phone })).toEqual([]);
});

test.each(['0501234567', '+1234567', '+1234567890123456', '+38050abc4567'])('rejects the phone %s', (phone) => {
  expect(getRegisterMessages({ phone })).toEqual(['form.phoneInvalid']);
});

test('accepts only a six-digit code', () => {
  expect(resetCodeSchema.safeParse({ code: '390724' }).success).toBe(true);
  expect(resetCodeSchema.safeParse({ code: '39072a' }).success).toBe(false);
});

test('requires the repeated password to match', () => {
  const password = 'secret-password';

  expect(newPasswordSchema.safeParse({ password, confirmPassword: password }).success).toBe(true);
  expect(newPasswordSchema.safeParse({ password, confirmPassword: 'other' }).success).toBe(false);
});

const getChangeMessages = (oldPassword: string, newPassword: string, confirmPassword: string): string[] =>
  changePasswordSchema
    .safeParse({ oldPassword, newPassword, confirmPassword })
    .error?.issues.map((issue) => issue.message) ?? [];

test('wants a new password that differs from the current one and is repeated', () => {
  expect(getChangeMessages('old-password', 'new-password', 'new-password')).toEqual([]);
  expect(getChangeMessages('old-password', 'old-password', 'old-password')).toEqual(['auth.passwordSame']);
  expect(getChangeMessages('old-password', 'new-password', 'other')).toEqual(['auth.passwordMismatch']);
});

test('sends the email in lower case on login, registration and password reset', () => {
  const values = { ...admin, email: 'Admin@HotBox.test' };

  expect(loginSchema.parse(values).email).toBe(admin.email);
  expect(registerSchema.parse(values).email).toBe(admin.email);
  expect(resetEmailSchema.parse(values).email).toBe(admin.email);
});
