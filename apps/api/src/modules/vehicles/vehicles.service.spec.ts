import { ConflictException } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('VehiclesService (in-memory)', () => {
  const prisma = new PrismaService();
  const orgA = 'org-a';
  const orgB = 'org-b';

  beforeEach(() => {
    prisma.db.vehicles.clear();
  });

  it('creates vehicle with normalized plate', () => {
    const service = new VehiclesService(prisma);
    const res = service.create(orgA, {
      plate: 'abc-1234',
      model: 'Van',
      year: '2020',
      status: 'active',
    });
    expect(res.plate).toBe('ABC1234');
  });

  it('rejects duplicate plate in same org', () => {
    const service = new VehiclesService(prisma);
    service.create(orgA, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' });
    expect(() => service.create(orgA, { plate: 'abc1234', model: 'Outra', year: '2021', status: 'active' })).toThrow(
      ConflictException,
    );
  });

  it('allows same plate in different orgs', () => {
    const service = new VehiclesService(prisma);
    service.create(orgA, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' });
    expect(() => service.create(orgB, { plate: 'ABC1234', model: 'Van', year: '2020', status: 'active' })).not.toThrow();
  });
});
