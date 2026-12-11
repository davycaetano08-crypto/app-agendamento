import { BadRequestException } from '@nestjs/common';
import { EmployeeUnavailabilitiesService } from './employee-unavailabilities.service';

describe('EmployeeUnavailabilitiesService (mock prisma)', () => {
  const orgA = 'org-a';

  function makePrisma() {
    type Row = { id: string; organizationId: string; employeeId: string; date: string; startTime: string; endTime: string; reason: string | null };
    const rows: Row[] = [];
    return {
      employeeUnavailability: {
        findMany: jest.fn(async () => rows),
        findFirst: jest.fn(async ({ where }: { where: { id: string; organizationId: string } }) =>
          rows.find((r) => r.id === where.id && r.organizationId === where.organizationId) ?? null,
        ),
        create: jest.fn(async ({ data }: { data: Omit<Row, 'id'> }) => {
          const row: Row = { id: `id-${rows.length + 1}`, ...data };
          rows.push(row);
          return row;
        }),
      },
    } as unknown as import('../../common/prisma/prisma.service').PrismaService;
  }

  it('creates unavailability', async () => {
    const prisma = makePrisma();
    const service = new EmployeeUnavailabilitiesService(prisma);
    const res = await service.create(orgA, {
      employeeId: 'emp-1',
      date: '2026-06-10',
      startTime: '09:00',
      endTime: '10:00',
    });
    expect(res.employeeId).toBe('emp-1');
  });

  it('rejects endTime <= startTime', async () => {
    const prisma = makePrisma();
    const service = new EmployeeUnavailabilitiesService(prisma);
    await expect(
      service.create(orgA, {
        employeeId: 'emp-1',
        date: '2026-06-10',
        startTime: '10:00',
        endTime: '09:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
