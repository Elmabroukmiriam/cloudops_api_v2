import { AlertsService } from './alerts.service';

const metric = { id: 1, type: 'CPU' as const, value: 95, serverId: 1, recordedAt: new Date() };
const rule = { id: 1, threshold: 80, severity: 'HIGH' };

function setup(openAlert: object | null) {
  const created: any[] = [];
  const prisma = {
    alertRule: { findMany: async () => [rule] },
    alert: {
      findFirst: async () => openAlert,
      create: async (args: any) => created.push(args.data),
    },
  };
  return { service: new AlertsService(prisma as any), created };
}

describe('AlertsService', () => {
  it('crée une alerte quand le seuil est atteint', async () => {
    const { service, created } = setup(null);

    await service.evaluate(metric);

    expect(created).toHaveLength(1);
    expect(created[0].severity).toBe('HIGH');
  });

  it('ne crée pas de doublon si une alerte est déjà ouverte', async () => {
    const { service, created } = setup({ id: 5 });

    await service.evaluate(metric);

    expect(created).toHaveLength(0);
  });
});