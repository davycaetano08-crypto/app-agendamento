import { ConflictException } from '@nestjs/common';
import { ServiceTypesService } from './service-types.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('ServiceTypesService (in-memory)', () => {
  const prisma = new PrismaService();
  const orgA = 'org-a';
  const orgB = 'org-b';

  beforeEach(() => {
    prisma.db.serviceTypes.clear();
  });

  it('creates service type with trimmed name', () => {
    const service = new ServiceTypesService(prisma);
    const res = service.create(orgA, { name: '  Limpeza  ', durationMinutes: 60 });
    expect(res.name).toBe('Limpeza');
    expect(res.active).toBe(true);
  });

  it('rejects duplicate name in same org (case-insensitive)', () => {
    const service = new ServiceTypesService(prisma);
    service.create(orgA, { name: 'Limpeza', durationMinutes: 60 });
    expect(() => service.create(orgA, { name: 'limpeza', durationMinutes: 90 })).toThrow(ConflictException);
  });

  it('allows same name in different orgs', () => {
    const service = new ServiceTypesService(prisma);
    service.create(orgA, { name: 'Limpeza', durationMinutes: 60 });
    expect(() => service.create(orgB, { name: 'Limpeza', durationMinutes: 60 })).not.toThrow();
  });
});
