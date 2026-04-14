import { describe, expect, it } from 'vitest';
import { loginSchema, signupSchema } from '../validators/auth.validator.js';

describe('auth validation schemas', () => {
  it('accepts a valid signup payload', () => {
    const { error } = signupSchema.validate({
      firstname: 'Baraa',
      lastname: 'Wehbe',
      username: 'baraa_wehbe',
      password: 'StrongPass123'
    });

    expect(error).toBeUndefined();
  });

  it('rejects invalid signup payloads', () => {
    const { error } = signupSchema.validate({
      firstname: 'B',
      lastname: '',
      username: 'a',
      password: '123'
    });

    expect(error).toBeDefined();
  });

  it('accepts a valid login payload', () => {
    const { error } = loginSchema.validate({
      username: 'baraa_wehbe',
      password: 'StrongPass123'
    });

    expect(error).toBeUndefined();
  });
});
