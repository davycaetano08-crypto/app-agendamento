import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizePlate(plate: string) {
    return plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  async list(organizationId: string) {
    return this.prisma.vehicle.findMany({ where: { organizationId }, orderBy: { plate: 'asc' } });
  }

  async getById(organizationId: string, id: string) {
    const v = await this.prisma.vehicle.findFirst({ where: { id, organizationId } });
    if (!v) throw new NotFoundException('Veículo não encontrado');
    return v;
  }

  async create(organizationId: string, dto: CreateVehicleDto) {
    const plate = this.normalizePlate(dto.plate);
    if (!plate) throw new ConflictException('Placa inválida');
    try {
      return await this.prisma.vehicle.create({
        data: {
          organizationId,
          plate,
          model: dto.model,
          year: dto.year,
          status: dto.status as 'active' | 'maintenance' | 'inactive',
          notes: dto.notes ?? null,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Já existe veículo com esta placa nesta organização');
      }
      throw e;
    }
  }
}
