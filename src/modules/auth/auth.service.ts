import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '@/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './interfaces/auth-response.interface';

@Injectable()
export class AuthService {
  constructor(private readonly prismaService: PrismaService) { }

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    try {
      const { email, password, username } = registerDto;
      const user = await this.prismaService.user.create({
        data: {
          email,
          passwordHash: password,
          username,
        },
        select: {
          id: true,
          username: true,
          email: true,
        },
      });

      return {
        user,
        access_token: '',
        refresh_token: '',
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            "User with this email already exists.",
          );
        }
      }
      throw new InternalServerErrorException("Failed to register user.");
    }
  }
}
