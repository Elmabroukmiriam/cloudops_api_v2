import { Body, Controller, Get, Param, ParseEnumPipe, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { MetricType, Role } from '@prisma/client';
import { Roles } from '../auth/decorators';
import { CreateMetricDto } from './dto';
import { MetricsService } from './metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private metrics: MetricsService) {}

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post()
  create(@Body() dto: CreateMetricDto) {
    return this.metrics.create(dto);
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('simulate/:serverId')
  simulate(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.metrics.simulate(serverId);
  }

  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'serverId', required: false })
  @ApiQuery({ name: 'type', required: false, enum: MetricType })
  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('serverId') serverId?: string,
    @Query('type', new ParseEnumPipe(MetricType, { optional: true })) type?: MetricType,
  ) {
    return this.metrics.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      Number(serverId) || undefined,
      type,
    );
  }

  @Get('server/:serverId/history')
  history(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.metrics.history(serverId);
  }
}