import { RolesGuard } from './roles.guard';

function check(userRole: string) {
  const reflector = { getAllAndOverride: () => ['ADMIN'] };
  const context = {
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: { role: userRole } }) }),
  };
  return new RolesGuard(reflector as any).canActivate(context as any);
}

describe('RolesGuard', () => {
  it('autorise un ADMIN', () => {
    expect(check('ADMIN')).toBe(true);
  });

  it('refuse un VIEWER', () => {
    expect(check('VIEWER')).toBe(false);
  });
});