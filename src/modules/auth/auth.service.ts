import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
import { UserService } from '@modules/user/user.service';
import { HashingService } from '@/common/hashing/hashing.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly hashingService: HashingService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    try {
      const { email, password, username } = registerDto;
      const passwordHash = await this.hashingService.hashData(password);

      const user = await this.userService.createUser({
        email,
        passwordHash,
        username,
      });

      return {
        user,
        access_token: '',
        refresh_token: '',
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('User with this email already exists.');
        }
      }
      throw new InternalServerErrorException('Failed to register user.');
    }
  }
}
