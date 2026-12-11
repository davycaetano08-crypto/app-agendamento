import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CustomersModule } from './modules/customers/customers.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { ServiceTypesModule } from './modules/service-types/service-types.module';
import { BusinessHoursModule } from './modules/business-hours/business-hours.module';
import { EmployeeUnavailabilitiesModule } from './modules/employee-unavailabilities/employee-unavailabilities.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    CustomersModule,
    VehiclesModule,
    ServiceTypesModule,
    BusinessHoursModule,
    EmployeeUnavailabilitiesModule,
  ],
})
export class AppModule {}
