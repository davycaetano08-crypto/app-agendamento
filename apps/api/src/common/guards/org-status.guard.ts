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

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as { userId: string; organizationId: string } | undefined;
    if (!user?.organizationId) {
      throw new UnauthorizedException('Contexto de organização ausente');
    }
    const org = await this.prisma.organization.findUnique({
      where: { id: user.organizationId },
      select: { id: true, status: true },
    });
    if (!org) {
      throw new UnauthorizedException('Organização não encontrada');
    }
    if (org.status === 'suspended_full') {
      throw new ForbiddenException('Organização suspensa (acesso bloqueado)');
    }
    return true;
  }
}
