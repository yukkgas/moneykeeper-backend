import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User, UserWithPasswordHash } from './interfaces/user.interface';
import { HashingService } from '../../common/hashing/hashing.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly hashingService: HashingService,
  ) {}

  async createUser(data: CreateUserData): Promise<User> {
    try {
      const { email, username, password } = data;
      const passwordHash = await this.hashingService.hashData(password);

      return await this.prismaService.user.create({
        data: {
          email,
          username,
          passwordHash,
        },
        select: { id: true, username: true, email: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('User with this email or username already exists.');
      }
      throw error;
    }
  }

  async findUserForAuth(email: string): Promise<UserWithPasswordHash> {
    const user = await this.prismaService.user.findUnique({
      where: { email },
      select: { id: true, username: true, email: true, passwordHash: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findUserById(id: string): Promise<User> {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      select: { id: true, username: true, email: true },
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    return user;
  }
}
