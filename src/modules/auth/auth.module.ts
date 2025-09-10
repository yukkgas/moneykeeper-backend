import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '@modules/user/user.module';
import { HashingModule } from '@/common/hashing/hashing.module';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  imports: [UserModule, HashingModule],
})
export class AuthModule {}
