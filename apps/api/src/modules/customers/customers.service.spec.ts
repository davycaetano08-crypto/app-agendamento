import { ConflictException } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('CustomersService (in-memory)', () => {
  const prisma = new PrismaService();
  const orgA = 'org-a';
  const orgB = 'org-b';

  beforeEach(() => {
    prisma.db.customers.clear();
    prisma.db.customerAddresses.clear();
  });

  it('creates customer with address', () => {
    const service = new CustomersService(prisma);
    const res = service.create(orgA, {
      type: 'PF',
      name: 'João',
      document: '529.982.247-25',
      phone: '11999999999',
      addresses: [
        {
          street: 'Rua 1',
          number: '10',
          neighborhood: 'Centro',
          city: 'SP',
          state: 'SP',
          postalCode: '01000-000',
        },
      ],
    });
    const created = res as Record<string, unknown>;
    expect(created.document).toBe('52998224725');
    expect(Array.isArray(created.addresses) && created.addresses.length).toBe(1);
  });

  it('rejects duplicate document in same org', () => {
    const service = new CustomersService(prisma);
    const dto = {
      type: 'PF' as const,
      name: 'João',
      document: '529.982.247-25',
      phone: '11999999999',
      addresses: [
        {
          street: 'Rua 1',
          number: '10',
          neighborhood: 'Centro',
          city: 'SP',
          state: 'SP',
          postalCode: '01000-000',
        },
      ],
    };
    service.create(orgA, dto);
    expect(() => service.create(orgA, { ...dto, name: 'Outro' })).toThrow(ConflictException);
  });

  it('allows same document in different orgs', () => {
    const service = new CustomersService(prisma);
    const dto = {
      type: 'PF' as const,
      name: 'João',
      document: '529.982.247-25',
      phone: '11999999999',
      addresses: [
        {
          street: 'Rua 1',
          number: '10',
          neighborhood: 'Centro',
          city: 'SP',
          state: 'SP',
          postalCode: '01000-000',
        },
      ],
    };
    service.create(orgA, dto);
    expect(() => service.create(orgB, dto)).not.toThrow();
  });
});
