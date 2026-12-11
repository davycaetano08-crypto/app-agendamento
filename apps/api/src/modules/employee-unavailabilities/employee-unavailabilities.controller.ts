import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgStatusGuard } from '../../common/guards/org-status.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { EmployeeUnavailabilitiesService } from './employee-unavailabilities.service';
import { CreateEmployeeUnavailabilityDto } from './dto/create-employee-unavailability.dto';

@UseGuards(JwtAuthGuard, OrgStatusGuard)
@Controller('employee-unavailabilities')
export class EmployeeUnavailabilitiesController {
  constructor(private readonly service: EmployeeUnavailabilitiesService) {}

  @Get()
  list(@CurrentUser() user: { userId: string; organizationId: string }) {
    return this.service.list(user.organizationId);
  }

  @Get(':id')
  getById(@CurrentUser() user: { userId: string; organizationId: string }, @Param('id') id: string) {
    return this.service.getById(user.organizationId, id);
  }

  @Post()
  create(@CurrentUser() user: { userId: string; organizationId: string }, @Body() dto: CreateEmployeeUnavailabilityDto) {
    return this.service.create(user.organizationId, dto);
  }
}
