import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateServiceTypeDto } from './dto/create-service-type.dto';

@Injectable()
export class ServiceTypesService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeName(name: string) {
    return name.trim().toLowerCase();
  }

  list(organizationId: string) {
    const items: Record<string, unknown>[] = [];
    for (const s of this.prisma.db.serviceTypes.values()) {
      if (s.organizationId === organizationId) items.push(s);
    }
    return items;
  }

  getById(organizationId: string, id: string) {
    const s = this.prisma.db.serviceTypes.get(id);
    if (!s || s.organizationId !== organizationId) throw new NotFoundException('Tipo de serviço não encontrado');
    return s;
  }

  create(organizationId: string, dto: CreateServiceTypeDto) {
    const name = dto.name.trim();
    const key = this.normalizeName(name);
    if (!key) throw new ConflictException('Nome inválido');

    for (const s of this.prisma.db.serviceTypes.values()) {
      if (s.organizationId === organizationId && this.normalizeName(String(s.name)) === key) {
        throw new ConflictException('Já existe tipo de serviço com este nome nesta organização');
      }
    }

    const id = randomUUID();
    const serviceType = {
      id,
      organizationId,
      name,
      durationMinutes: dto.durationMinutes,
      defaultPrice: dto.defaultPrice ?? null,
      active: dto.active ?? true,
    };
    this.prisma.db.serviceTypes.set(id, serviceType);
    return serviceType;
  }
}
