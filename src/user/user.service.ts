import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User } from './interfaces/user.interface';

@Injectable()
export class UserService {
    constructor(private readonly prismaService: PrismaService) { }

    async createUser(data: CreateUserData): Promise<User> {
        return this.prismaService.user.create({
            data,
            select: { id: true, username: true, email: true },
        });
    }
}
