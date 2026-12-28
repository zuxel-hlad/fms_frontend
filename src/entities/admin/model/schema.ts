import { z } from 'zod';

import { registerSchema } from '@/entities/auth/@x/admin';

export const editedAdminSchema = registerSchema.extend({ password: z.string() });
