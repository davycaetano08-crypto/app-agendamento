import { isValidCpf, normalizeCpf } from './cpf';

describe('cpf utils', () => {
  it('normalizes cpf', () => {
    expect(normalizeCpf('529.982.247-25')).toBe('52998224725');
  });

  it('validates a valid cpf', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
  });

  it('rejects invalid cpf', () => {
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });
});
