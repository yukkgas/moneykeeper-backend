import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from '@modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './config/jwt.config';
import { validationSchema } from './config/validation.schema';
import { TransactionModule } from '@modules/transaction/transaction.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig],
      validationSchema,
    }),
    PrismaModule,
    AuthModule,
    TransactionModule,
  ],
  providers: [AppService],
})
export class AppModule {}
