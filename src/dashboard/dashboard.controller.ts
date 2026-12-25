import { Controller, Get } from '@nestjs/common';
import { AlertStatus, ServerStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async stats() {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [projects, servers, applications, onlineServers] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.server.count(),
      this.prisma.application.count(),
      this.prisma.server.count({ where: { status: ServerStatus.ONLINE } }),
    ]);

    const openAlerts = await this.prisma.alert.groupBy({
      by: ['severity'],
      where: { status: AlertStatus.OPEN },
      _count: true,
    });

    const averages = await this.prisma.metric.groupBy({
      by: ['type'],
      where: { recordedAt: { gte: since } },
      _avg: { value: true },
    });

    return {
      totals: { projects, servers, applications },
      availability: servers ? Math.round((onlineServers / servers) * 100) : 0,
      openAlerts: openAlerts.map((a) => ({ severity: a.severity, count: a._count })),
      averages: averages.map((m) => ({
        type: m.type,
        value: Math.round((m._avg.value ?? 0) * 10) / 10,
      })),
    };
  }
}