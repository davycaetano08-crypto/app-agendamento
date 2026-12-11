import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateEmployeeUnavailabilityDto } from './dto/create-employee-unavailability.dto';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

@Injectable()
export class EmployeeUnavailabilitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.employeeUnavailability.findMany({
      where: { organizationId },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async getById(organizationId: string, id: string) {
    const u = await this.prisma.employeeUnavailability.findFirst({ where: { id, organizationId } });
    if (!u) throw new NotFoundException('Indisponibilidade não encontrada');
    return u;
  }

  async create(organizationId: string, dto: CreateEmployeeUnavailabilityDto) {
    if (toMinutes(dto.endTime) <= toMinutes(dto.startTime)) {
      throw new BadRequestException('endTime deve ser maior que startTime');
    }
    return this.prisma.employeeUnavailability.create({
      data: {
        organizationId,
        employeeId: dto.employeeId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        reason: dto.reason ?? null,
      },
    });
  }
}
