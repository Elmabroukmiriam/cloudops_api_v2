import { Injectable } from '@nestjs/common';
import { AlertStatus, Metric } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAlertRuleDto } from './dto';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  createRule(dto: CreateAlertRuleDto) {
    return this.prisma.alertRule.create({ data: dto });
  }

  findRules() {
    return this.prisma.alertRule.findMany({ orderBy: { id: 'asc' } });
  }

  removeRule(id: number) {
    return this.prisma.alertRule.delete({ where: { id } });
  }

  findAlerts(status?: AlertStatus) {
    return this.prisma.alert.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
  }

  async evaluate(metric: Metric) {
    const rules = await this.prisma.alertRule.findMany({
      where: {
        serverId: metric.serverId,
        metric: metric.type,
        threshold: { lte: metric.value },
      },
    });
    for (const rule of rules) {
      const open = await this.prisma.alert.findFirst({
        where: { ruleId: rule.id, status: AlertStatus.OPEN },
      });
      if (open) continue;
      await this.prisma.alert.create({
        data: {
          message: `${metric.type} à ${metric.value}% (seuil ${rule.threshold}%)`,
          severity: rule.severity,
          ruleId: rule.id,
          serverId: metric.serverId,
        },
      });
    }
  }

  acknowledge(id: number) {
    return this.prisma.alert.update({
      where: { id, status: AlertStatus.OPEN },
      data: { status: AlertStatus.ACKNOWLEDGED },
    });
  }

  resolve(id: number) {
    return this.prisma.alert.update({
      where: { id, status: { not: AlertStatus.RESOLVED } },
      data: { status: AlertStatus.RESOLVED, resolvedAt: new Date() },
    });
  }
}