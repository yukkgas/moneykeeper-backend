import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '@modules/user/user.module';
import { TokenModule } from '@modules/token/token.module';
import { HashingModule } from '@/common/hashing/hashing.module';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from '@/config/jwt.config';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';
import { AuthResponseInterceptor } from './interceptors/auth-response.interceptor';
import { CookiesModule } from '@/common/cookies/cookies.module';
import { ClearCookiesInterceptor } from './interceptors/clear-cookies.interceptor';
import { CookiesService } from '@/common/cookies/cookies.service';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';

@Module({
  controllers: [AuthController],
  imports: [
    ConfigModule.forFeature(jwtConfig),
    UserModule,
    TokenModule,
    HashingModule,
    CookiesModule,
  ],
  providers: [
    AuthService,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    AuthResponseInterceptor,
    ClearCookiesInterceptor,
    CookiesService,
  ],
})
export class AuthModule {}
