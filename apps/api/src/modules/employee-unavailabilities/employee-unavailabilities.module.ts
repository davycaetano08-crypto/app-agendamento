import { Module } from '@nestjs/common';
import { EmployeeUnavailabilitiesController } from './employee-unavailabilities.controller';
import { EmployeeUnavailabilitiesService } from './employee-unavailabilities.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [EmployeeUnavailabilitiesController],
  providers: [EmployeeUnavailabilitiesService],
})
export class EmployeeUnavailabilitiesModule {}
