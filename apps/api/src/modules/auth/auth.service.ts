import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { isValidCnpj, normalizeCnpj } from '../../common/utils/cnpj';
import { validatePasswordStrength } from '../../common/utils/password';
import { RegisterOrganizationDto } from './dto/register-org.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async registerOrganization(dto: RegisterOrganizationDto) {
    const cnpj = normalizeCnpj(dto.cnpj);
    if (!isValidCnpj(cnpj)) {
      throw new BadRequestException('CNPJ inválido');
    }

    for (const org of this.prisma.db.organizations.values()) {
      if (org.cnpj === cnpj) {
        throw new ConflictException('CNPJ já cadastrado');
      }
    }

    const emailLower = dto.adminEmail.toLowerCase();
    for (const user of this.prisma.db.users.values()) {
      if (user.email === emailLower) {
        throw new ConflictException('E-mail do administrador já cadastrado');
      }
    }

    const pwdError = validatePasswordStrength(dto.adminPassword);
    if (pwdError) {
      throw new BadRequestException(pwdError);
    }

    const passwordHash = await bcrypt.hash(dto.adminPassword, 12);
    const orgId = randomUUID();
    const userId = randomUUID();
    const memberId = randomUUID();

    const org = {
      id: orgId,
      legalName: dto.legalName,
      tradeName: dto.tradeName,
      cnpj,
      email: dto.email,
      phone: dto.phone,
      addressLine: dto.addressLine,
      city: dto.city,
      state: dto.state,
      postalCode: dto.postalCode,
      status: 'active',
    };
    const user = {
      id: userId,
      email: emailLower,
      passwordHash,
      fullName: dto.adminFullName,
      isSuperAdmin: false,
    };
    const member = {
      id: memberId,
      organizationId: orgId,
      userId,
      role: 'admin' as const,
    };

    this.prisma.db.organizations.set(orgId, org);
    this.prisma.db.users.set(userId, user);
    this.prisma.db.organizationMembers.set(memberId, member);

    const tokens = await this.issueTokens(userId, orgId);
    return {
      organization: { id: org.id, tradeName: org.tradeName, cnpj: org.cnpj },
      user: { id: user.id, email: user.email, fullName: user.fullName },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const emailLower = dto.email.toLowerCase();
    let user: Record<string, unknown> | null = null;
    for (const u of this.prisma.db.users.values()) {
      if (u.email === emailLower) {
        user = u;
        break;
      }
    }
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash as string);
    if (!ok) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    let membership: Record<string, unknown> | null = null;
    for (const m of this.prisma.db.organizationMembers.values()) {
      if (m.userId === user.id) {
        membership = m;
        break;
      }
    }
    if (!membership) {
      throw new UnauthorizedException('Usuário sem organização vinculada');
    }
    const org = this.prisma.db.organizations.get(membership.organizationId as string);
    if (!org) {
      throw new UnauthorizedException('Organização não encontrada');
    }
    if (org.status === 'suspended_full') {
      throw new UnauthorizedException('Organização suspensa');
    }

    const tokens = await this.issueTokens(user.id as string, membership.organizationId as string);
    return {
      user: { id: user.id, email: user.email, fullName: user.fullName, role: membership.role },
      organization: { id: org.id, tradeName: org.tradeName, status: org.status },
      ...tokens,
    };
  }

  private async issueTokens(userId: string, organizationId: string) {
    const accessToken = await this.jwtService.signAsync({ sub: userId, organizationId });
    return { accessToken };
  }
}
