import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User } from './interfaces/user.interface';
import { HashingService } from '@/common/hashing/hashing.service';

@Injectable()
export class UserService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly hashingService: HashingService
  ) { }

  async createUser(data: CreateUserData): Promise<User> {

    const passwordHash = await this.hashingService.hashData(data.password);

    return this.prismaService.user.create({
      data: {
        ...data,
        passwordHash,
      },
      select: { id: true, username: true, email: true },
    });
  }
}
