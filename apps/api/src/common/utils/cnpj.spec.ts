import { isValidCnpj, normalizeCnpj } from './cnpj';

describe('cnpj utils', () => {
  it('normalizes cnpj', () => {
    expect(normalizeCnpj('11.222.333/0001-81')).toBe('11222333000181');
  });

  it('validates a valid cnpj', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true);
  });

  it('rejects invalid cnpj', () => {
    expect(isValidCnpj('11.222.333/0001-00')).toBe(false);
  });
});
