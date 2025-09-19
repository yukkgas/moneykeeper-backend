import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { HashingModule } from '@/common/hashing/hashing.module';

@Module({
  providers: [TokenService],
  exports: [TokenService],
  imports: [JwtModule.register({}), HashingModule],
})
export class TokenModule {}
