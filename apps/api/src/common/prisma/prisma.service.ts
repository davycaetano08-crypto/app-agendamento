import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

export type InMemoryDb = {
  organizations: Map<string, Record<string, unknown>>;
  users: Map<string, Record<string, unknown>>;
  organizationMembers: Map<string, Record<string, unknown>>;
  refreshTokens: Map<string, Record<string, unknown>>;
  customers: Map<string, Record<string, unknown>>;
  customerAddresses: Map<string, Record<string, unknown>>;
  vehicles: Map<string, Record<string, unknown>>;
  serviceTypes: Map<string, Record<string, unknown>>;
  businessHours: Map<string, Record<string, unknown>>;
  employeeUnavailabilities: Map<string, Record<string, unknown>>;
};

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public db: InMemoryDb = {
    organizations: new Map(),
    users: new Map(),
    organizationMembers: new Map(),
    refreshTokens: new Map(),
    customers: new Map(),
    customerAddresses: new Map(),
    vehicles: new Map(),
    serviceTypes: new Map(),
    businessHours: new Map(),
    employeeUnavailabilities: new Map(),
  };

  async onModuleInit() {
    return;
  }

  async onModuleDestroy() {
    return;
  }
}
