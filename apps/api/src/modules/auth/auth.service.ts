import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '../../generated/prisma/client';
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

    const existingOrg = await this.prisma.organization.findUnique({ where: { cnpj } });
    if (existingOrg) {
      throw new ConflictException('CNPJ já cadastrado');
    }

    const emailLower = dto.adminEmail.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email: emailLower } });
    if (existingUser) {
      throw new ConflictException('E-mail do administrador já cadastrado');
    }

    const pwdError = validatePasswordStrength(dto.adminPassword);
    if (pwdError) {
      throw new BadRequestException(pwdError);
    }

    const passwordHash = await bcrypt.hash(dto.adminPassword, 12);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const org = await tx.organization.create({
          data: {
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
          },
        });
        const user = await tx.user.create({
          data: {
            email: emailLower,
            passwordHash,
            fullName: dto.adminFullName,
            isSuperAdmin: false,
          },
        });
        await tx.organizationMember.create({
          data: {
            organizationId: org.id,
            userId: user.id,
            role: 'admin',
          },
        });
        return { org, user };
      });

      const tokens = await this.issueTokens(result.user.id, result.org.id);
      return {
        organization: { id: result.org.id, tradeName: result.org.tradeName, cnpj: result.org.cnpj },
        user: { id: result.user.id, email: result.user.email, fullName: result.user.fullName },
        ...tokens,
      };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Registro duplicado');
      }
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const emailLower = dto.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId: user.id },
    });
    if (!membership) {
      throw new UnauthorizedException('Usuário sem organização vinculada');
    }
    const org = await this.prisma.organization.findUnique({ where: { id: membership.organizationId } });
    if (!org) {
      throw new UnauthorizedException('Organização não encontrada');
    }
    if (org.status === 'suspended_full') {
      throw new UnauthorizedException('Organização suspensa');
    }

    const tokens = await this.issueTokens(user.id, membership.organizationId);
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
