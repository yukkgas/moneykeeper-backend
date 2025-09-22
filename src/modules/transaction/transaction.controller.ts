import { Body, Controller, Post, UseGuards, Get, Delete, Param } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { JwtAccessGuard } from '@/modules/auth/guards/jwt-access.guard';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { type User } from '@/modules/user/types/user.types';

@UseGuards(JwtAccessGuard)
@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post('create')
  async createTransaction(@CurrentUser() user: User, @Body() data: CreateTransactionDto) {
    return await this.transactionService.createTransaction(user.id, data);
  }

  @Get('my')
  async getMyTransactions(@CurrentUser() user: User) {
    return await this.transactionService.getMyTransactions(user.id);
  }

  @Delete(':id')
  async deleteMyTransaction(@CurrentUser() user: User, @Param('id') id: string) {
    return await this.transactionService.deleteMyTransaction(user.id, id);
  }
}
