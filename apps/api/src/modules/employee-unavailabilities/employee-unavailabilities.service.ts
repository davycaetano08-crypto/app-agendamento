import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateEmployeeUnavailabilityDto } from './dto/create-employee-unavailability.dto';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

@Injectable()
export class EmployeeUnavailabilitiesService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    const items: Record<string, unknown>[] = [];
    for (const u of this.prisma.db.employeeUnavailabilities.values()) {
      if (u.organizationId === organizationId) items.push(u);
    }
    return items;
  }

  getById(organizationId: string, id: string) {
    const u = this.prisma.db.employeeUnavailabilities.get(id);
    if (!u || u.organizationId !== organizationId) throw new NotFoundException('Indisponibilidade não encontrada');
    return u;
  }

  create(organizationId: string, dto: CreateEmployeeUnavailabilityDto) {
    if (toMinutes(dto.endTime) <= toMinutes(dto.startTime)) {
      throw new BadRequestException('endTime deve ser maior que startTime');
    }
    const id = randomUUID();
    const record = {
      id,
      organizationId,
      employeeId: dto.employeeId,
      date: dto.date,
      startTime: dto.startTime,
      endTime: dto.endTime,
      reason: dto.reason ?? null,
    };
    this.prisma.db.employeeUnavailabilities.set(id, record);
    return record;
  }
}
