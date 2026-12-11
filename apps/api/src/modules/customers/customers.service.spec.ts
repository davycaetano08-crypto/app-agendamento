import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { CustomersService } from './customers.service';

describe('CustomersService (mock prisma)', () => {
  const orgA = 'org-a';
  const orgB = 'org-b';

  function makePrisma() {
    type Addr = { id: string; customerId: string; organizationId: string; label: string | null; street: string; number: string; complement: string | null; neighborhood: string; city: string; state: string; postalCode: string; notes: string | null };
    type Cust = { id: string; organizationId: string; type: string; name: string; document: string; phone: string; notes: string | null; addresses: Addr[] };
    const customers: Cust[] = [];
    return {
      customer: {
        findMany: jest.fn(async ({ where }: { where: { organizationId: string } }) =>
          customers.filter((c) => c.organizationId === where.organizationId).map((c) => ({ ...c, addresses: c.addresses ?? [] })),
        ),
        findFirst: jest.fn(async ({ where }: { where: { id: string; organizationId: string } }) => {
          const c = customers.find((x) => x.id === where.id && x.organizationId === where.organizationId);
          return c ? { ...c, addresses: c.addresses ?? [] } : null;
        }),
        create: jest.fn(async ({ data }: { data: { organizationId: string; type: string; name: string; document: string; phone: string; notes?: string | null; addresses?: { create?: Array<Record<string, unknown>> } } }) => {
          const exists = customers.find((c) => c.organizationId === data.organizationId && c.document === data.document);
          if (exists) {
            throw new Prisma.PrismaClientKnownRequestError('Unique', { code: 'P2002', clientVersion: 'test', meta: {} });
          }
          const id = `cust-${customers.length + 1}`;
          const createdAddrs = data.addresses?.create ?? [];
          const addresses: Addr[] = createdAddrs.map((a, i) => ({
            id: `addr-${i + 1}`,
            customerId: id,
            organizationId: data.organizationId,
            label: (a.label as string | null) ?? null,
            street: a.street as string,
            number: a.number as string,
            complement: (a.complement as string | null) ?? null,
            neighborhood: a.neighborhood as string,
            city: a.city as string,
            state: a.state as string,
            postalCode: a.postalCode as string,
            notes: (a.notes as string | null) ?? null,
          }));
          const row: Cust = { id, organizationId: data.organizationId, type: data.type, name: data.name, document: data.document, phone: data.phone, notes: data.notes ?? null, addresses };
          customers.push(row);
          return row;
        }),
      },
    } as unknown as import('../../common/prisma/prisma.service').PrismaService;
  }

  it('creates customer with address', async () => {
    const prisma = makePrisma();
    const service = new CustomersService(prisma);
    const res = await service.create(orgA, {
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
    expect(res.document).toBe('52998224725');
    expect(res.addresses.length).toBe(1);
  });

  it('rejects duplicate document in same org', async () => {
    const prisma = makePrisma();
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
    await service.create(orgA, dto);
    await expect(service.create(orgA, { ...dto, name: 'Outro' })).rejects.toThrow(ConflictException);
  });

  it('allows same document in different orgs', async () => {
    const prisma = makePrisma();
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
    await service.create(orgA, dto);
    await expect(service.create(orgB, dto)).resolves.toBeTruthy();
  });
});
