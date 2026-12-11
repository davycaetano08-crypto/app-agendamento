import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizePlate(plate: string) {
    return plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  list(organizationId: string) {
    const items: Record<string, unknown>[] = [];
    for (const v of this.prisma.db.vehicles.values()) {
      if (v.organizationId === organizationId) items.push(v);
    }
    return items;
  }

  getById(organizationId: string, id: string) {
    const v = this.prisma.db.vehicles.get(id);
    if (!v || v.organizationId !== organizationId) throw new NotFoundException('Veículo não encontrado');
    return v;
  }

  create(organizationId: string, dto: CreateVehicleDto) {
    const plate = this.normalizePlate(dto.plate);
    if (!plate) throw new ConflictException('Placa inválida');

    for (const v of this.prisma.db.vehicles.values()) {
      if (v.organizationId === organizationId && v.plate === plate) {
        throw new ConflictException('Já existe veículo com esta placa nesta organização');
      }
    }

    const id = randomUUID();
    const vehicle = {
      id,
      organizationId,
      plate,
      model: dto.model,
      year: dto.year,
      status: dto.status,
      notes: dto.notes ?? null,
    };
    this.prisma.db.vehicles.set(id, vehicle);
    return vehicle;
  }
}
