import { BadRequestException } from '@nestjs/common';
import { EmployeeUnavailabilitiesService } from './employee-unavailabilities.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('EmployeeUnavailabilitiesService (in-memory)', () => {
  const prisma = new PrismaService();
  const orgA = 'org-a';

  beforeEach(() => {
    prisma.db.employeeUnavailabilities.clear();
  });

  it('creates unavailability', () => {
    const service = new EmployeeUnavailabilitiesService(prisma);
    const res = service.create(orgA, {
      employeeId: 'emp-1',
      date: '2026-06-10',
      startTime: '09:00',
      endTime: '10:00',
    });
    expect(res.employeeId).toBe('emp-1');
  });

  it('rejects endTime <= startTime', () => {
    const service = new EmployeeUnavailabilitiesService(prisma);
    expect(() =>
      service.create(orgA, {
        employeeId: 'emp-1',
        date: '2026-06-10',
        startTime: '10:00',
        endTime: '09:00',
      }),
    ).toThrow(BadRequestException);
  });
});
