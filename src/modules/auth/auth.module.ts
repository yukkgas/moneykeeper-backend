import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '@modules/user/user.module';
import { TokenModule } from '@modules/token/token.module';
import { HashingModule } from '@/common/hashing/hashing.module';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from '@/config/jwt.config';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';
import { AuthResponseInterceptor } from './interceptors/auth-repsonse.interceptor';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtAccessStrategy, AuthResponseInterceptor],
  imports: [ConfigModule.forFeature(jwtConfig), UserModule, TokenModule, HashingModule],
})
export class AuthModule {}
