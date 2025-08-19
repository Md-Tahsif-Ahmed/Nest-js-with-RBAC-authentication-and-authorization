import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async validateUser(username: string, password: string) {
    const user = await this.users.findByUsername(username);
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;
    const { password: _pwd, ...safe } = user;
    return safe;
  }

  async login(username: string, password: string) {
    const safe = await this.validateUser(username, password);
    if (!safe) throw new UnauthorizedException('Invalid credentials');
    const payload = { sub: safe.id, username: safe.username, role: safe.role };
    return { access_token: this.jwt.sign(payload), user: safe };
  }
}
