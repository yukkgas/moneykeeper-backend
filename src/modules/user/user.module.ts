import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { HashingModule } from '@/common/hashing/hashing.module';

@Module({
  providers: [UserService],
  exports: [UserService],
  imports: [HashingModule],
})
export class UserModule {}
