import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMS_KEY } from '../decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';
import { rolePermissions } from '../role-permissions';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const needed = this.reflector.getAllAndOverride<Permission[]>(PERMS_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!needed || needed.length === 0) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { role?: Role };
    if (!user?.role) return false;

    const grants = rolePermissions[user.role] ?? [];
    return needed.every((p) => grants.includes(p));
  }
}
