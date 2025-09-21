import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './types/auth.types';
import { UserService } from '../user/user.service';
import { TokenService } from '../token/token.service';
import { LoginDto } from './dto/login.dto';
import { HashingService } from '../../common/hashing/hashing.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    private readonly hashingService: HashingService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const user = await this.userService.createUser(registerDto);

    const { accessToken, refreshToken } = await this.tokenService.generateAndSaveTokens({
      sub: user.id,
      username: user.username,
      email: user.email,
    });

    return {
      user,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.userService.findUserForAuth(loginDto.email);

    const arePasswordsMatching = await this.hashingService.compareData(
      loginDto.password,
      user.passwordHash,
    );

    if (!arePasswordsMatching) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { passwordHash: _, ...safeUser } = user;

    const { accessToken, refreshToken } = await this.tokenService.generateAndSaveTokens({
      sub: safeUser.id,
      username: safeUser.username,
      email: safeUser.email,
    });

    return {
      user: safeUser,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async logout(userId: string, jti: string): Promise<void> {
    await this.tokenService.revokeRefreshToken(jti, userId);
  }

  async refresh(jti: string, userId: string): Promise<AuthResponse> {
    await this.tokenService.revokeRefreshToken(jti, userId);

    const { accessToken, refreshToken } = await this.tokenService.generateAndSaveTokens({
      sub: userId,
      username: userId,
      email: userId,
    });

    const user = await this.userService.findUserById(userId);

    return {
      user,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }
}
