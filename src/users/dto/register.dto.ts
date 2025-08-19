import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class RegisterDto {
  @IsString()
  username: string;

  @IsString()
  @MinLength(5)
  password: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
