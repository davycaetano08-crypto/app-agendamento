import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { isValidCpfOrCnpj, normalizeCpfCnpj } from '../../common/utils/cpf';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    const items: Record<string, unknown>[] = [];
    for (const c of this.prisma.db.customers.values()) {
      if (c.organizationId === organizationId) items.push(this.withAddresses(c));
    }
    return items;
  }

  getById(organizationId: string, id: string) {
    const c = this.prisma.db.customers.get(id);
    if (!c || c.organizationId !== organizationId) throw new NotFoundException('Cliente não encontrado');
    return this.withAddresses(c);
  }

  create(organizationId: string, dto: CreateCustomerDto) {
    const document = normalizeCpfCnpj(dto.document);
    if (!isValidCpfOrCnpj(document)) {
      throw new BadRequestException('CPF/CNPJ inválido');
    }
    const expectedLen = dto.type === 'PF' ? 11 : 14;
    if (document.length !== expectedLen) {
      throw new BadRequestException('Documento não corresponde ao tipo informado');
    }

    for (const c of this.prisma.db.customers.values()) {
      if (c.organizationId === organizationId && c.document === document) {
        throw new ConflictException('Já existe cliente com este documento nesta organização');
      }
    }

    const id = randomUUID();
    const customer = {
      id,
      organizationId,
      type: dto.type,
      name: dto.name,
      document,
      phone: dto.phone,
      notes: dto.notes ?? null,
    };
    this.prisma.db.customers.set(id, customer);

    for (const addr of dto.addresses ?? []) {
      const addrId = randomUUID();
      this.prisma.db.customerAddresses.set(addrId, {
        id: addrId,
        customerId: id,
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
      });
    }

    return this.withAddresses(customer);
  }

  private withAddresses(customer: Record<string, unknown>) {
    const addresses: Record<string, unknown>[] = [];
    for (const a of this.prisma.db.customerAddresses.values()) {
      if (a.customerId === customer.id) addresses.push(a);
    }
    return { ...customer, addresses };
  }
}
