import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User, UserWithPasswordHash } from './interfaces/user.interface';
import { HashingService } from '../../common/hashing/hashing.service';
import { Prisma } from '@prisma/client';
import { userSelect, userWithPasswordHashSelect } from './constants/user.selectors';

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
        select: userSelect,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('User with this email or username already exists.');
      }
      throw error;
    }
  }

  async findUserForAuth(email: string): Promise<UserWithPasswordHash> {
    const user = await this._findUser(
      {
        where: { email },
        select: userWithPasswordHashSelect,
      },
      `User with email "${email}" not found`,
    );

    return user;
  }

  async findUserById(id: string): Promise<User> {
    const user = await this._findUser(
      {
        where: { id },
        select: userSelect,
      },
      `User with ID "${id}" not found`,
    );

    return user;
  }

  private async _findUser<T extends Prisma.UserFindUniqueArgs>(
    findArgs: T,
    errorMessage: string = 'User not found',
  ) {
    const user = await this.prismaService.user.findUnique(findArgs);

    if (!user) {
      throw new NotFoundException(errorMessage);
    }

    return user;
  }
}
