import { Body, Controller, Delete, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { AlertStatus, Role } from '@prisma/client';
import { Roles } from '../auth/decorators';
import { AlertsService } from './alerts.service';
import { CreateAlertRuleDto } from './dto';

@Controller()
export class AlertsController {
  constructor(private alerts: AlertsService) {}

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('alert-rules')
  createRule(@Body() dto: CreateAlertRuleDto) {
    return this.alerts.createRule(dto);
  }

  @Get('alert-rules')
  findRules() {
    return this.alerts.findRules();
  }

  @Roles(Role.ADMIN)
  @Delete('alert-rules/:id')
  removeRule(@Param('id', ParseIntPipe) id: number) {
    return this.alerts.removeRule(id);
  }

  @ApiQuery({ name: 'status', required: false, enum: AlertStatus })
  @Get('alerts')
  findAlerts(
    @Query('status', new ParseEnumPipe(AlertStatus, { optional: true })) status?: AlertStatus,
  ) {
    return this.alerts.findAlerts(status);
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Patch('alerts/:id/acknowledge')
  acknowledge(@Param('id', ParseIntPipe) id: number) {
    return this.alerts.acknowledge(id);
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Patch('alerts/:id/resolve')
  resolve(@Param('id', ParseIntPipe) id: number) {
    return this.alerts.resolve(id);
  }
}