import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { User } from '../user/interfaces/user.interface';

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashingService: HashingService,
  ) {}

  async create(token: string, userId: string, jti: string, expiresAt: Date) {
    const tokenHash = await this.hashingService.hashData(token);
    return this.prisma.refreshToken.create({
      data: { jti, userId, tokenHash, expiresAt },
    });
  }

  async validateToken(token: string, jti: string, userId: string): Promise<User> {
    const tokenRecord = await this.findByJtiAndUserId(jti, userId);

    if (!tokenRecord) {
      throw new ForbiddenException('Refresh token not found in database');
    }

    if (this.isTokenExpired(tokenRecord.expiresAt)) {
      await this.deleteById(tokenRecord.id);
      throw new ForbiddenException('Refresh token expired');
    }

    const isValid = await this.hashingService.compareData(token, tokenRecord.tokenHash);

    if (!isValid) {
      await this.deleteById(tokenRecord.id);
      throw new ForbiddenException('Invalid refresh token');
    }

    return tokenRecord.user;
  }

  async findByJtiAndUserId(jti: string, userId: string) {
    return this.prisma.refreshToken.findFirst({
      where: { jti, userId },
      include: { user: true },
    });
  }

  async deleteByJtiAndUserId(jti: string, userId: string) {
    return this.prisma.refreshToken.deleteMany({
      where: { jti, userId },
    });
  }

  async deleteAllForUser(userId: string) {
    return this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  async deleteById(id: string) {
    return this.prisma.refreshToken.delete({
      where: { id },
    });
  }

  isTokenExpired(expiresAt: Date): boolean {
    return expiresAt < new Date();
  }
}
