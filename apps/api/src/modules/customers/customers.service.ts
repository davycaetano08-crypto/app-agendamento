import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { isValidCpfOrCnpj, normalizeCpfCnpj } from '../../common/utils/cpf';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.customer.findMany({
      where: { organizationId },
      include: { addresses: true },
      orderBy: { name: 'asc' },
    });
  }

  async getById(organizationId: string, id: string) {
    const c = await this.prisma.customer.findFirst({
      where: { id, organizationId },
      include: { addresses: true },
    });
    if (!c) throw new NotFoundException('Cliente não encontrado');
    return c;
  }

  async create(organizationId: string, dto: CreateCustomerDto) {
    const document = normalizeCpfCnpj(dto.document);
    if (!isValidCpfOrCnpj(document)) {
      throw new BadRequestException('CPF/CNPJ inválido');
    }
    const expectedLen = dto.type === 'PF' ? 11 : 14;
    if (document.length !== expectedLen) {
      throw new BadRequestException('Documento não corresponde ao tipo informado');
    }
    try {
      return await this.prisma.customer.create({
        data: {
          organizationId,
          type: dto.type as 'PF' | 'PJ',          name: dto.name,
          document,
          phone: dto.phone,
          notes: dto.notes ?? null,
          addresses: {
            create: (dto.addresses ?? []).map((addr) => ({
              organizationId,
              label: addr.label ?? null,
              street: addr.street,
              number: addr.number,
              complement: addr.complement ?? null,
              neighborhood: addr.neighborhood,
              city: addr.city,
              state: addr.state,
              postalCode: addr.postalCode,
              notes: addr.notes ?? null,
            })),
          },
        },
        include: { addresses: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Já existe cliente com este documento nesta organização');
      }
      throw e;
    }
  }
}
