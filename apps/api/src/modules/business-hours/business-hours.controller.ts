import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgStatusGuard } from '../../common/guards/org-status.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { BusinessHoursService } from './business-hours.service';
import { CreateBusinessHourDto } from './dto/create-business-hour.dto';

@UseGuards(JwtAuthGuard, OrgStatusGuard)
@Controller('business-hours')
export class BusinessHoursController {
  constructor(private readonly businessHoursService: BusinessHoursService) {}

  @Get()
  list(@CurrentUser() user: { userId: string; organizationId: string }) {
    return this.businessHoursService.list(user.organizationId);
  }

  @Get(':id')
  getById(@CurrentUser() user: { userId: string; organizationId: string }, @Param('id') id: string) {
    return this.businessHoursService.getById(user.organizationId, id);
  }

  @Post()
  create(@CurrentUser() user: { userId: string; organizationId: string }, @Body() dto: CreateBusinessHourDto) {
    return this.businessHoursService.create(user.organizationId, dto);
  }
}
