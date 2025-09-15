import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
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

    const { accessToken, refreshToken } = await this.tokenService.generateTokens({
      userId: user.id,
      username: user.username,
      email: user.email,
    });

    // TODO: Сохранить refreshToken в базу данных для возможности выхода из системы.

    return {
      user,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.userService.findUserForAuth(loginDto.email);

    const arePasswordsMatching = await this.hashingService.compareData(
      loginDto.password,
      user?.passwordHash ?? '',
    );

    if (!user || !arePasswordsMatching) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const { passwordHash: _, ...safeUser } = user;

    const { accessToken, refreshToken } = await this.tokenService.generateTokens({
      userId: safeUser.id,
      username: safeUser.username,
      email: safeUser.email,
    });

    // TODO: Сохранить refreshToken в базу данных.

    return {
      user: safeUser,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }
}
