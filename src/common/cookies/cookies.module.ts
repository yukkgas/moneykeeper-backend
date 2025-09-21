import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CookiesService } from './cookies.service';
import jwtConfig from '@/config/jwt.config';

@Module({
  imports: [ConfigModule.forFeature(jwtConfig)],
  providers: [CookiesService],
  exports: [CookiesService],
})
export class CookiesModule {}
