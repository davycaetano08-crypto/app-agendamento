import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrgStatusGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user as { userId: string; organizationId: string } | undefined;
    if (!user?.organizationId) {
      throw new UnauthorizedException('Contexto de organização ausente');
    }
    const org = this.prisma.db.organizations.get(user.organizationId);
    if (!org) {
      throw new UnauthorizedException('Organização não encontrada');
    }
    if (org.status === 'suspended_full') {
      throw new ForbiddenException('Organização suspensa (acesso bloqueado)');
    }
    // suspended_operational: pode consultar, mas bloqueia escrita — será aplicado por rota; aqui apenas não bloqueia totalmente.
    return true;
  }
}
