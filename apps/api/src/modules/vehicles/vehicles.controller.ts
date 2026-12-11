import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgStatusGuard } from '../../common/guards/org-status.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

@UseGuards(JwtAuthGuard, OrgStatusGuard)
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  list(@CurrentUser() user: { userId: string; organizationId: string }) {
    return this.vehiclesService.list(user.organizationId);
  }

  @Get(':id')
  getById(@CurrentUser() user: { userId: string; organizationId: string }, @Param('id') id: string) {
    return this.vehiclesService.getById(user.organizationId, id);
  }

  @Post()
  create(@CurrentUser() user: { userId: string; organizationId: string }, @Body() dto: CreateVehicleDto) {
    return this.vehiclesService.create(user.organizationId, dto);
  }
}
