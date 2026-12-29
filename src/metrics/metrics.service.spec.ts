import { MetricsService } from './metrics.service';

describe('MetricsService', () => {
  it('vérifie les alertes après chaque mesure', async () => {
    const checked: any[] = [];
    const prisma = { metric: { create: async (args: any) => args.data } };
    const alerts = { evaluate: async (m: any) => checked.push(m) };
    const service = new MetricsService(prisma as any, alerts as any);

    await service.create({ type: 'CPU', value: 50, serverId: 1 });

    expect(checked).toHaveLength(1);
  });
});