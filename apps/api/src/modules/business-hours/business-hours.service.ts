import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBusinessHourDto } from './dto/create-business-hour.dto';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

@Injectable()
export class BusinessHoursService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.businessHour.findMany({
      where: { organizationId },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async getById(organizationId: string, id: string) {
    const b = await this.prisma.businessHour.findFirst({ where: { id, organizationId } });
    if (!b) throw new NotFoundException('Horário não encontrado');
    return b;
  }

  async create(organizationId: string, dto: CreateBusinessHourDto) {
    if (toMinutes(dto.closeTime) <= toMinutes(dto.openTime)) {
      throw new BadRequestException('closeTime deve ser maior que openTime');
    }
    try {
      return await this.prisma.businessHour.create({
        data: {
          organizationId,
          dayOfWeek: dto.dayOfWeek,
          openTime: dto.openTime,
          closeTime: dto.closeTime,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Já existe horário para este dia da semana nesta organização');
      }
      throw e;
    }
  }
}
