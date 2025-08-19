import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findById(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  findByUsername(username: string) {
    return this.repo.findOne({ where: { username } });
  }

  async create(username: string, password: string, role: Role = Role.USER) {
    const exists = await this.findByUsername(username);
    if (exists) throw new ConflictException('Username already exists');
    const hashed = await bcrypt.hash(password, 10);
    const user = this.repo.create({ username, password: hashed, role });
    const saved = await this.repo.save(user);
    return this.toSafe(saved);
  }

  async findAllSafe() {
    const users = await this.repo.find();
    return users.map((u) => this.toSafe(u));
  }

  async updateUser(requester: User, id: number, data: Partial<User>) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    // ✅ ADMIN সবকিছু করতে পারবে, USER শুধু নিজেরটাতে পারবে
    if (requester.role !== Role.ADMIN && requester.id !== id) {
      throw new ForbiddenException('You can only update your own account');
    }

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    Object.assign(user, data);
    const updated = await this.repo.save(user);
    return this.toSafe(updated);
  }

  async deleteUser(requester: User, id: number) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    // ✅ ADMIN সব ডিলিট করতে পারবে, USER শুধু নিজেরটা
    if (requester.role !== Role.ADMIN && requester.id !== id) {
      throw new ForbiddenException('You can only delete your own account');
    }

    await this.repo.remove(user);
    return { message: 'User deleted successfully' };
  }

  private toSafe(user: User) {
    const { password, ...safe } = user as any;
    return safe;
  }
}
