import { PrismaService } from '@/prisma/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class TransactionService {
    constructor(
        private readonly prismaService: PrismaService,
    ) { }

    async createTransaction(userId: string, dto: CreateTransactionDto) {
        const { amount, type, category, description, date } = dto;
        return await this.prismaService.transaction.create({
            data: {
                userId,
                amount,
                type,
                category,
                description,
                ...(date ? { date: new Date(date) } : {}),
            },
        });
    }

    async getMyTransactions(userId: string) {
        return this.prismaService.transaction.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });
    }

    async deleteMyTransaction(userId: string, id: string) {
        const result = await this.prismaService.transaction.deleteMany({
            where: { id, userId },
        });
        if (result.count === 0) {
            throw new NotFoundException('Transaction not found');
        }
        return { success: true };
    }
}
