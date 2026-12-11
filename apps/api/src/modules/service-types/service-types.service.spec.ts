import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { ServiceTypesService } from './service-types.service';

describe('ServiceTypesService (mock prisma)', () => {
  const orgA = 'org-a';
  const orgB = 'org-b';

  function makePrisma() {
    type Row = { id: string; organizationId: string; name: string; durationMinutes: number; defaultPrice: number | null; active: boolean };
    const rows: Row[] = [];
    return {
      serviceType: {
        findMany: jest.fn(async ({ where }: { where: { organizationId: string } }) =>
          rows.filter((r) => r.organizationId === where.organizationId),
        ),
        findFirst: jest.fn(async ({ where }: { where: { id: string; organizationId: string } }) =>
          rows.find((r) => r.id === where.id && r.organizationId === where.organizationId) ?? null,
        ),
        create: jest.fn(async ({ data }: { data: Omit<Row, 'id'> }) => {
          const exists = rows.find(
            (r) => r.organizationId === data.organizationId && r.name.toLowerCase() === data.name.toLowerCase(),
          );
          if (exists) {
            throw new Prisma.PrismaClientKnownRequestError('Unique', { code: 'P2002', clientVersion: 'test', meta: {} });
          }
          const row: Row = { id: `id-${rows.length + 1}`, ...data };
          rows.push(row);
          return row;
        }),
      },
    } as unknown as import('../../common/prisma/prisma.service').PrismaService;
  }

  it('creates service type with trimmed name', async () => {
    const prisma = makePrisma();
    const service = new ServiceTypesService(prisma);
    const res = await service.create(orgA, { name: '  Limpeza  ', durationMinutes: 60 });
    expect(res.name).toBe('Limpeza');
    expect(res.active).toBe(true);
  });

  it('rejects duplicate name in same org (case-insensitive)', async () => {
    const prisma = makePrisma();
    const service = new ServiceTypesService(prisma);
    await service.create(orgA, { name: 'Limpeza', durationMinutes: 60 });
    await expect(service.create(orgA, { name: 'limpeza', durationMinutes: 90 })).rejects.toThrow(ConflictException);
  });

  it('allows same name in different orgs', async () => {
    const prisma = makePrisma();
    const service = new ServiceTypesService(prisma);
    await service.create(orgA, { name: 'Limpeza', durationMinutes: 60 });
    await expect(service.create(orgB, { name: 'Limpeza', durationMinutes: 60 })).resolves.toBeTruthy();
  });
});
