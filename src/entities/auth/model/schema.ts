import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;

export type LoginErrorKey = 'form.emailRequired' | 'form.emailInvalid' | 'auth.passwordRequired' | 'form.minLength';

export const loginSchema = z.object({
  email: z.email({
    error: (issue): LoginErrorKey => (issue.input === '' ? 'form.emailRequired' : 'form.emailInvalid'),
  }),
  password: z.string().min(PASSWORD_MIN_LENGTH, {
    error: (issue): LoginErrorKey => (issue.input === '' ? 'auth.passwordRequired' : 'form.minLength'),
  }),
});

export type LoginValues = z.infer<typeof loginSchema>;
