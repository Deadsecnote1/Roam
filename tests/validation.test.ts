import { loginSchema, registerSchema } from '../src/features/auth/validation';

const registration = {
  firstName: 'Emily',
  lastName: 'Johnson',
  username: 'emilys',
  email: 'emily@example.com',
  password: 'password123',
  confirmPassword: 'password123',
};
test('login trims usernames and accepts existing service passwords without registration rules', () => {
  expect(loginSchema.parse({ username: ' emilys ', password: 'short' })).toEqual({
    username: 'emilys',
    password: 'short',
  });
  expect(loginSchema.safeParse({ username: ' ', password: '' }).success).toBe(false);
});
test('registration reports a mismatched confirmation on the correct field', () => {
  const result = registerSchema.safeParse({ ...registration, confirmPassword: 'different' });
  expect(result.success).toBe(false);
  if (!result.success)
    expect(result.error.issues.some((issue) => issue.path[0] === 'confirmPassword')).toBe(true);
});
test('registration rejects invalid email, short password, and invalid username', () => {
  expect(registerSchema.safeParse({ ...registration, email: 'invalid' }).success).toBe(false);
  expect(
    registerSchema.safeParse({ ...registration, password: 'short', confirmPassword: 'short' })
      .success,
  ).toBe(false);
  expect(registerSchema.safeParse({ ...registration, username: 'has spaces' }).success).toBe(false);
  expect(registerSchema.safeParse(registration).success).toBe(true);
});
