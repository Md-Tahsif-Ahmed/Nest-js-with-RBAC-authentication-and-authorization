import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../common/enums/permission.enum';
import { RegisterDto } from './dto/register.dto';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.users.create(dto.username, dto.password, dto.role ?? Role.USER);
  }

  @Roles(Role.ADMIN)
  @Get('admin-list')
  adminList() {
    return this.users.findAllSafe();
  }

  @Permissions(Permission.USER_READ)
  @Get()
  listAllByPermission() {
    return this.users.findAllSafe();
  }

  // ✅ নিজের account আপডেট
  @Permissions(Permission.USER_UPDATE)
  @Patch(':id')
  update(@Req() req, @Param('id') id: number, @Body() body: any) {
    return this.users.updateUser(req.user, +id, body);
  }

  // ✅ নিজের account ডিলিট
  @Permissions(Permission.USER_DELETE)
  @Delete(':id')
  delete(@Req() req, @Param('id') id: number) {
    return this.users.deleteUser(req.user, +id);
  }
}
