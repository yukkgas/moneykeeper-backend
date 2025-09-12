import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
import { UserService } from '@modules/user/user.service';
import { TokenService } from '@modules/token/token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    try {
      const user = await this.userService.createUser(registerDto);

      const { accessToken, refreshToken } = await this.tokenService.generateTokens({
        userId: user.id,
        username: user.username,
        email: user.email,
      });

      return {
        user,
        access_token: accessToken,
        refresh_token: refreshToken,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('User with this email already exists.');
        }
      }
      console.log(error);
      throw new InternalServerErrorException('Failed to register user.');
    }
  }
}
