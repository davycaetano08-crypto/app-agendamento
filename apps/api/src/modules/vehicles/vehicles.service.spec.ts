import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { VehiclesService } from './vehicles.service';

describe('VehiclesService (mock prisma)', () => {
  const orgA = 'org-a';
  const orgB = 'org-b';

  function makePrisma() {
    type Row = { id: string; organizationId: string; plate: string; model: string; year: string; status: string; notes: string | null };
    const rows: Row[] = [];
    return {
      vehicle: {
        findMany: jest.fn(async ({ where }: { where: { organizationId: string } }) =>
          rows.filter((r) => r.organizationId === where.organizationId),
        ),
        findFirst: jest.fn(async ({ where }: { where: { id: string; organizationId: string } }) =>
          rows.find((r) => r.id === where.id && r.organizationId === where.organizationId) ?? null,
        ),
        create: jest.fn(async ({ data }: { data: Omit<Row, 'id'> }) => {
          const exists = rows.find((r) => r.organizationId === data.organizationId && r.plate === data.plate);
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

  it('creates vehicle with normalized plate', async () => {
    const prisma = makePrisma();
    const service = new VehiclesService(prisma);
    const res = await service.create(orgA, {
      plate: 'abc-1234',
      model: 'Van',
      year: '2020',
      status: 'active',
    });
    expect(res.plate).toBe('ABC1234');
  });

  it('rejects duplicate plate in same org', async () => {
    const prisma = makePrisma();
    const service = new VehiclesService(prisma);
    await service.create(orgA, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' });
    await expect(
      service.create(orgA, { plate: 'abc1234', model: 'Outra', year: '2021', status: 'active' }),
    ).rejects.toThrow(ConflictException);
  });

  it('allows same plate in different orgs', async () => {
    const prisma = makePrisma();
    const service = new VehiclesService(prisma);
    await service.create(orgA, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' });
    await expect(service.create(orgB, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' })).resolves.toBeTruthy();
  });
});
