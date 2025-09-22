import { TransactionCategory, TransactionType } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsDateString } from "class-validator";

export class CreateTransactionDto {

    @IsNotEmpty()
    @IsNumber()
    amount: number;

    @IsNotEmpty()
    @IsEnum(TransactionType)
    type: TransactionType;

    @IsNotEmpty()
    @IsEnum(TransactionCategory)
    category: TransactionCategory;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsDateString()
    date?: string; // ISO date string, will be converted to Date in service
}
