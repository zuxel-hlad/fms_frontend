import { z } from 'zod';

export type LoginErrorKey = 'emailRequired' | 'emailInvalid' | 'passwordRequired' | 'passwordTooShort';

export const loginSchema = z.object({
  email: z.email({
    error: (issue): LoginErrorKey => (issue.input === '' ? 'emailRequired' : 'emailInvalid'),
  }),
  password: z.string().min(8, {
    error: (issue): LoginErrorKey => (issue.input === '' ? 'passwordRequired' : 'passwordTooShort'),
  }),
});

export type LoginValues = z.infer<typeof loginSchema>;
