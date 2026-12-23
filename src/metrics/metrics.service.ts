import { Injectable } from '@nestjs/common';
import { MetricType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMetricDto } from './dto';
import { AlertsService } from '../alerts/alerts.service';

@Injectable()
export class MetricsService {
    constructor(private prisma: PrismaService, private alerts: AlertsService) {}

  async create(dto: CreateMetricDto) {
    const metric = await this.prisma.metric.create({ data: dto });
    await this.alerts.evaluate(metric);
    return metric;
  }

  async simulate(serverId: number) {
    await this.prisma.server.findUniqueOrThrow({ where: { id: serverId } });
    const random = () => Math.round(Math.random() * 1000) / 10;
    const cpu = await this.create({ type: MetricType.CPU, value: random(), serverId });
    const ram = await this.create({ type: MetricType.RAM, value: random(), serverId });
    return [cpu, ram];
  }

  async findAll(page: number, limit: number, serverId?: number, type?: MetricType) {
    const where = { serverId, type };
    const [data, total] = await Promise.all([
      this.prisma.metric.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { recordedAt: 'desc' },
      }),
      this.prisma.metric.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  history(serverId: number) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return this.prisma.metric.findMany({
      where: { serverId, recordedAt: { gte: since } },
      orderBy: { recordedAt: 'asc' },
    });
  }
}