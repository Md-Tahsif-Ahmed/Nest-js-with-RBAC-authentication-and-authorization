import { SetMetadata } from '@nestjs/common';
import { Permission } from '../../common/enums/permission.enum';
export const PERMS_KEY = 'perms';
export const Permissions = (...perms: Permission[]) =>
  SetMetadata(PERMS_KEY, perms);
