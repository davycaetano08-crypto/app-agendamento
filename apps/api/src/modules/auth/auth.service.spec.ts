import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import type { PrismaService } from '../../common/prisma/prisma.service';

describe('AuthService (mock prisma)', () => {
  const jwtService = { signAsync: jest.fn().mockResolvedValue('token') } as unknown as JwtService;

  function makePrisma() {
    return {
      organization: {
        findUnique: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
      organizationMember: {
        findFirst: jest.fn(),
      },
      $transaction: jest.fn(),
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers organization and admin', async () => {
    const prisma = makePrisma();
    prisma.organization.findUnique.mockResolvedValue(null);
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.$transaction.mockImplementation(async (cb: (tx: unknown) => Promise<unknown>) => {
      const tx = {
        organization: { create: jest.fn().mockResolvedValue({ id: 'org-1', tradeName: 'Empresa', cnpj: '11222333000181' }) },
        user: { create: jest.fn().mockResolvedValue({ id: 'user-1', email: 'admin@empresa.com', fullName: 'Admin' }) },
        organizationMember: { create: jest.fn().mockResolvedValue({}) },
      };
      return cb(tx);
    });
    const service = new AuthService(prisma as unknown as PrismaService, jwtService);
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
    const prisma = makePrisma();
    prisma.organization.findUnique.mockResolvedValue({ id: 'org-x' });
    const service = new AuthService(prisma as unknown as PrismaService, jwtService);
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
    await expect(service.registerOrganization(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('login fails with wrong password', async () => {
    const prisma = makePrisma();
    const hash = await bcrypt.hash('12345678', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'admin@empresa.com',
      passwordHash: hash,
      fullName: 'Admin',
    });
    prisma.organizationMember.findFirst.mockResolvedValue({
      userId: 'user-1',
      organizationId: 'org-1',
      role: 'admin',
    });
    prisma.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      tradeName: 'Empresa',
      status: 'active',
    });
    const service = new AuthService(prisma as unknown as PrismaService, jwtService);
    await expect(service.login({ email: 'admin@empresa.com', password: 'wrongpass' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
