import { Controller, Post, Body, UseGuards, Get, UseInterceptors, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './types/auth.types';
import { LoginDto } from './dto/login.dto';
import { JwtAccessGuard } from './guards/jwt-access.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { type User } from '../user/types/user.types';
import { AuthResponseInterceptor } from './interceptors/auth-response.interceptor';
import { ClearCookiesInterceptor } from './interceptors/clear-cookies.interceptor';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { type Request } from 'express';
import { type RefreshStrategyResult } from '@/modules/token/types/jwt.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseInterceptors(AuthResponseInterceptor)
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(registerDto);
  }

  @UseInterceptors(AuthResponseInterceptor)
  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(loginDto);
  }

  @UseInterceptors(ClearCookiesInterceptor)
  @UseGuards(JwtRefreshGuard)
  @Post('logout')
  async logout(@Req() req: Request & { user: RefreshStrategyResult }) {
    return this.authService.logout(req.user.id, req.user.jti);
  }

  @UseGuards(JwtAccessGuard)
  @Get('profile')
  profile(@CurrentUser() user: User): User {
    return user;
  }

  @UseInterceptors(AuthResponseInterceptor)
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(@Req() req: Request & { user: RefreshStrategyResult }) {
    return this.authService.refresh(req.user.jti, req.user.id);
  }
}
