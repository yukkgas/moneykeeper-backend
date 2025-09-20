import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { HashingModule } from '@/common/hashing/hashing.module';
import { UserModule } from '../user/user.module';
import { RefreshTokenService } from './refresh-token.service';

@Module({
  providers: [TokenService, RefreshTokenService],
  exports: [TokenService, RefreshTokenService],
  imports: [JwtModule.register({}), HashingModule, UserModule],
})
export class TokenModule {}
