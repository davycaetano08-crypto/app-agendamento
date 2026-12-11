import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgStatusGuard } from '../../common/guards/org-status.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ServiceTypesService } from './service-types.service';
import { CreateServiceTypeDto } from './dto/create-service-type.dto';

@UseGuards(JwtAuthGuard, OrgStatusGuard)
@Controller('service-types')
export class ServiceTypesController {
  constructor(private readonly serviceTypesService: ServiceTypesService) {}

  @Get()
  list(@CurrentUser() user: { userId: string; organizationId: string }) {
    return this.serviceTypesService.list(user.organizationId);
  }

  @Get(':id')
  getById(@CurrentUser() user: { userId: string; organizationId: string }, @Param('id') id: string) {
    return this.serviceTypesService.getById(user.organizationId, id);
  }

  @Post()
  create(@CurrentUser() user: { userId: string; organizationId: string }, @Body() dto: CreateServiceTypeDto) {
    return this.serviceTypesService.create(user.organizationId, dto);
  }
}
