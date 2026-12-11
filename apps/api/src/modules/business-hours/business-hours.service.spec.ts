import { BadRequestException, ConflictException } from '@nestjs/common';
import { BusinessHoursService } from './business-hours.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('BusinessHoursService (in-memory)', () => {
  const prisma = new PrismaService();
  const orgA = 'org-a';
  const orgB = 'org-b';

  beforeEach(() => {
    prisma.db.businessHours.clear();
  });

  it('creates business hour', () => {
    const service = new BusinessHoursService(prisma);
    const res = service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    expect(res.dayOfWeek).toBe(1);
  });

  it('rejects closeTime <= openTime', () => {
    const service = new BusinessHoursService(prisma);
    expect(() => service.create(orgA, { dayOfWeek: 1, openTime: '18:00', closeTime: '08:00' })).toThrow(BadRequestException);
  });

  it('rejects duplicate dayOfWeek in same org', () => {
    const service = new BusinessHoursService(prisma);
    service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    expect(() => service.create(orgA, { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00' })).toThrow(ConflictException);
  });

  it('allows same dayOfWeek in different orgs', () => {
    const service = new BusinessHoursService(prisma);
    service.create(orgA, { dayOfWeek: 1, openTime: '08:00', closeTime: '18:00' });
    expect(() => service.create(orgB, { dayOfWeek: 1, openTime: '09:00', closeTime: '17:00' })).not.toThrow();
  });
});
