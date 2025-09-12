import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { TokenService } from './token.service';
import jwtConfig from '@/config/jwt.config';

@Module({
  imports: [JwtModule.register({}), ConfigModule.forFeature(jwtConfig)],
  providers: [TokenService],
  exports: [TokenService],
})
export class TokenModule {}
