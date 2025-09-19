import { Injectable, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from '../../config/jwt.config';
import { type ConfigType } from '@nestjs/config';
import { Tokens } from './interfaces/tokens.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { randomUUID } from 'crypto';
import ms from 'ms';
import { DurationString } from '../../common/types/duration-string.type';
import { Response } from 'express';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly prismaService: PrismaService,
    private readonly hashingService: HashingService,
  ) { }

  async generateAndSaveTokens(payload: JwtPayload): Promise<Tokens> {
    const jti = randomUUID();

    const [accessToken, refreshToken] = await Promise.all([
      this.signToken(
        payload,
        this.jwtConfiguration.accessExpirationTime,
        this.jwtConfiguration.accessSecret,
        jti,
      ),
      this.signToken(
        payload,
        this.jwtConfiguration.refreshExpirationTime,
        this.jwtConfiguration.refreshSecret,
        jti,
      ),
    ]);

    await this.saveRefreshToken(refreshToken, payload.sub, jti);

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(token: string, userId: string, jti: string): Promise<void> {
    const tokenHash = await this.hashingService.hashData(token);

    const expirationTimeInMs = ms(this.jwtConfiguration.refreshExpirationTime as DurationString);
    const expiresAt = new Date(Date.now() + expirationTimeInMs);

    await this.prismaService.refreshToken.create({
      data: {
        jti,
        userId,
        tokenHash,
        expiresAt,
      },
    });
  }

  setRefreshTokenCookie(response: Response, refreshToken: string): void {
    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: 'strict' as const,
      maxAge: ms(this.jwtConfiguration.refreshExpirationTime as DurationString),
    };

    response.cookie('refreshToken', refreshToken, cookieOptions);
  }

  private signToken(
    payload: JwtPayload,
    expiresIn: string,
    secret: string,
    jwtid: string,
  ): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret,
      expiresIn,
      jwtid,
    });
  }
}
