import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
});
export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, 'Enter at least 2 characters.').max(50),
    lastName: z.string().trim().min(1, 'Enter your last name.').max(50),
    username: z
      .string()
      .trim()
      .min(3, 'Use at least 3 characters.')
      .max(30)
      .regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers, and underscores.'),
    email: z.email('Enter a valid email address.'),
    password: z.string().min(8, 'Use at least 8 characters.').max(100),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });
export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

export const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
});
export const sessionTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export const sessionSchema = sessionTokensSchema.extend({ user: userSchema });
export type User = z.infer<typeof userSchema>;
export type Session = z.infer<typeof sessionSchema>;
