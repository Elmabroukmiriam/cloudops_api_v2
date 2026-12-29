import { ServersService } from './servers.service';

describe('ServersService', () => {
  it('calcule la pagination', async () => {
    let query: any;
    const prisma = {
      server: {
        findMany: async (args: any) => {
          query = args;
          return [];
        },
        count: async () => 25,
      },
    };
    const service = new ServersService(prisma as any);

    const result = await service.findAll(3, 10);

    expect(query.skip).toBe(20);
    expect(query.take).toBe(10);
    expect(result.total).toBe(25);
  });
});