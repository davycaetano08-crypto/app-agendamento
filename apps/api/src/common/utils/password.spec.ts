import { validatePasswordStrength } from './password';

describe('password utils', () => {
  it('rejects short password', () => {
    expect(validatePasswordStrength('123')).not.toBeNull();
  });

  it('accepts long enough password', () => {
    expect(validatePasswordStrength('12345678')).toBeNull();
  });
});
