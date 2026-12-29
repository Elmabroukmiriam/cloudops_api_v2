import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

const dto = { email: 'a@test.com', password: 'password123', fullName: 'Test' };

describe('AuthService', () => {
  it('donne le rôle ADMIN au premier compte et hache le mot de passe', async () => {
    let saved: any;
    const prisma = {
      user: {
        count: async () => 0,
        create: async (args: any) => (saved = args.data),
      },
    };
    const service = new AuthService(prisma as any, {} as any);

    await service.register(dto);

    expect(saved.role).toBe('ADMIN');
    expect(saved.password).not.toBe(dto.password);
    expect(await bcrypt.compare(dto.password, saved.password)).toBe(true);
  });

  it('refuse un mauvais mot de passe', async () => {
    const password = await bcrypt.hash('password123', 10);
    const prisma = { user: { findUnique: async () => ({ id: 1, password }) } };
    const service = new AuthService(prisma as any, {} as any);

    await expect(
      service.login({ email: dto.email, password: 'mauvais123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});