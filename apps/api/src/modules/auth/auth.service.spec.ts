import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('AuthService (in-memory)', () => {
  const jwtService = { signAsync: jest.fn().mockResolvedValue('token') } as unknown as JwtService;
  const prisma = new PrismaService();

  beforeEach(() => {
    prisma.db.organizations.clear();
    prisma.db.users.clear();
    prisma.db.organizationMembers.clear();
    prisma.db.refreshTokens.clear();
    jest.clearAllMocks();
  });

  it('registers organization and admin', async () => {
    const service = new AuthService(prisma, jwtService);
    const res = await service.registerOrganization({
      legalName: 'Empresa LTDA',
      tradeName: 'Empresa',
      cnpj: '11.222.333/0001-81',
      email: 'contato@empresa.com',
      phone: '11999999999',
      addressLine: 'Rua A, 1',
      city: 'São Paulo',
      state: 'SP',
      postalCode: '01000-000',
      adminFullName: 'Admin',
      adminEmail: 'admin@empresa.com',
      adminPassword: '12345678',
    });
    expect(res.organization.cnpj).toBe('11222333000181');
    expect(res.accessToken).toBe('token');
  });

  it('rejects duplicate cnpj', async () => {
    const service = new AuthService(prisma, jwtService);
    const dto = {
      legalName: 'Empresa LTDA',
      tradeName: 'Empresa',
      cnpj: '11.222.333/0001-81',
      email: 'contato@empresa.com',
      phone: '11999999999',
      addressLine: 'Rua A, 1',
      city: 'São Paulo',
      state: 'SP',
      postalCode: '01000-000',
      adminFullName: 'Admin',
      adminEmail: 'admin@empresa.com',
      adminPassword: '12345678',
    };
    await service.registerOrganization(dto);
    await expect(service.registerOrganization({ ...dto, adminEmail: 'other@empresa.com' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('login fails with wrong password', async () => {
    const service = new AuthService(prisma, jwtService);
    await service.registerOrganization({
      legalName: 'Empresa LTDA',
      tradeName: 'Empresa',
      cnpj: '11.222.333/0001-81',
      email: 'contato@empresa.com',
      phone: '11999999999',
      addressLine: 'Rua A, 1',
      city: 'São Paulo',
      state: 'SP',
      postalCode: '01000-000',
      adminFullName: 'Admin',
      adminEmail: 'admin@empresa.com',
      adminPassword: '12345678',
    });
    await expect(service.login({ email: 'admin@empresa.com', password: 'wrongpass' })).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
