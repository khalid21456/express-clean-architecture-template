import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string(),
  name: z.string().optional(),
  role: z.enum(['ADMIN', 'USER'])
});

export type CreateUserDto = z.infer<typeof createUserSchema>;