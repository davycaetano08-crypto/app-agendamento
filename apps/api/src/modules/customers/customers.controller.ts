import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgStatusGuard } from '../../common/guards/org-status.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';

@UseGuards(JwtAuthGuard, OrgStatusGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  list(@CurrentUser() user: { userId: string; organizationId: string }) {
    return this.customersService.list(user.organizationId);
  }

  @Get(':id')
  getById(@CurrentUser() user: { userId: string; organizationId: string }, @Param('id') id: string) {
    return this.customersService.getById(user.organizationId, id);
  }

  @Post()
  create(@CurrentUser() user: { userId: string; organizationId: string }, @Body() dto: CreateCustomerDto) {
    return this.customersService.create(user.organizationId, dto);
  }
}
