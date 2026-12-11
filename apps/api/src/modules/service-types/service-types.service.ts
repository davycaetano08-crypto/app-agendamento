import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateServiceTypeDto } from './dto/create-service-type.dto';

@Injectable()
export class ServiceTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.serviceType.findMany({ where: { organizationId }, orderBy: { name: 'asc' } });
  }

  async getById(organizationId: string, id: string) {
    const s = await this.prisma.serviceType.findFirst({ where: { id, organizationId } });
    if (!s) throw new NotFoundException('Tipo de serviço não encontrado');
    return s;
  }

  async create(organizationId: string, dto: CreateServiceTypeDto) {
    const name = dto.name.trim();
    if (!name) throw new ConflictException('Nome inválido');
    try {
      return await this.prisma.serviceType.create({
        data: {
          organizationId,
          name,
          durationMinutes: dto.durationMinutes,
          defaultPrice: dto.defaultPrice ?? null,
          active: dto.active ?? true,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Já existe tipo de serviço com este nome nesta organização');
      }
      throw e;
    }
  }
}
