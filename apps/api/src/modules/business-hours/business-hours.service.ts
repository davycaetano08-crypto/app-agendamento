import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBusinessHourDto } from './dto/create-business-hour.dto';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

@Injectable()
export class BusinessHoursService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    const items: Record<string, unknown>[] = [];
    for (const b of this.prisma.db.businessHours.values()) {
      if (b.organizationId === organizationId) items.push(b);
    }
    // sort by dayOfWeek
    items.sort((a, b) => Number(a.dayOfWeek) - Number(b.dayOfWeek));
    return items;
  }

  getById(organizationId: string, id: string) {
    const b = this.prisma.db.businessHours.get(id);
    if (!b || b.organizationId !== organizationId) throw new NotFoundException('Horário não encontrado');
    return b;
  }

  create(organizationId: string, dto: CreateBusinessHourDto) {
    if (toMinutes(dto.closeTime) <= toMinutes(dto.openTime)) {
      throw new BadRequestException('closeTime deve ser maior que openTime');
    }
    for (const b of this.prisma.db.businessHours.values()) {
      if (b.organizationId === organizationId && Number(b.dayOfWeek) === dto.dayOfWeek) {
        throw new ConflictException('Já existe horário para este dia da semana nesta organização');
      }
    }
    const id = randomUUID();
    const record = {
      id,
      organizationId,
      dayOfWeek: dto.dayOfWeek,
      openTime: dto.openTime,
      closeTime: dto.closeTime,
    };
    this.prisma.db.businessHours.set(id, record);
    return record;
  }
}
