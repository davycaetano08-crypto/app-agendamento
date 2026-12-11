import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { BusinessHoursService } from './business-hours.service';

describe('BusinessHoursService (mock prisma)', () => {
  const orgA = 'org-a';
  const orgB = 'org-b';

  function makePrisma() {
    type Row = { id: string; organizationId: string; dayOfWeek: number; openTime: string; closeTime: string };
    const rows: Row[] = [];
    return {
      businessHour: {
        findMany: jest.fn(async ({ where }: { where: { organizationId: string } }) =>
          rows.filter((r) => r.organizationId === where.organizationId).sort((a, b) => a.dayOfWeek - b.dayOfWeek),
        ),
        findFirst: jest.fn(async ({ where }: { where: { id: string; organizationId: string } }) =>
          rows.find((r) => r.id === where.id && r.organizationId === where.organizationId) ?? null,
        ),
        create: jest.fn(async ({ data }: { data: Omit<Row, 'id'> }) => {
          const exists = rows.find((r) => r.organizationId === data.organizationId && r.dayOfWeek === data.dayOfWeek);
          if (exists) {
            throw new Prisma.PrismaClientKnownRequestError('Unique constraint', { code: 'P2002', clientVersion: 'test', meta: {} });
          }
          const row: Row = { id: `id-${rows.length + 1}`, ...data };
          rows.push(row);
          return row;
        }),
      },
    } as unknown as import('../../common/prisma/prisma.service').PrismaService;
  }

  it('creates business hour', async () => {
    const prisma = makePrisma();
    const service = new BusinessHoursService(prisma);
    const res = await service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    expect(res.dayOfWeek).toBe(1);
  });

  it('rejects closeTime <= openTime', async () => {
    const prisma = makePrisma();
    const service = new BusinessHoursService(prisma);
    await expect(service.create(orgA, { dayOfWeek: 1, openTime: '18:00', closeTime: '08:00' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects duplicate dayOfWeek in same org', async () => {
    const prisma = makePrisma();
    const service = new BusinessHoursService(prisma);
    await service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    await expect(service.create(orgA, { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('allows same dayOfWeek in different orgs', async () => {
    const prisma = makePrisma();
    const service = new BusinessHoursService(prisma);
    await service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    await expect(service.create(orgB, { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00' })).resolves.toBeTruthy();
  });
});
