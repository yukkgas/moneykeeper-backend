import { Injectable, Inject, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from '../../config/jwt.config';
import { type ConfigType } from '@nestjs/config';
import { Tokens } from './interfaces/tokens.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { randomUUID } from 'crypto';
import ms from 'ms';
import { DurationString } from '../../common/types/duration-string.type';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly refreshTokenService: RefreshTokenService,
  ) {}

  async generateAndSaveTokens(payload: JwtPayload): Promise<Tokens> {
    const jti = randomUUID();

    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(payload, jti),
      this.signRefreshToken(payload, jti),
    ]);

    await this.saveRefreshToken(refreshToken, payload.sub, jti);
    return { accessToken, refreshToken };
  }

  async validateRefreshToken(token: string, jti: string, userId: string) {
    try {
      return await this.refreshTokenService.validateToken(token, jti, userId);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new UnauthorizedException('Refresh token validation failed');
    }
  }

  async revokeRefreshToken(jti: string, userId: string): Promise<void> {
    await this.refreshTokenService.deleteByJtiAndUserId(jti, userId);
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.refreshTokenService.deleteAllForUser(userId);
  }

  private async saveRefreshToken(token: string, userId: string, jti: string) {
    const expiresAt = new Date(
      Date.now() + ms(this.jwtConfiguration.refreshExpirationTime as DurationString),
    );
    await this.refreshTokenService.create(token, userId, jti, expiresAt);
  }

  private signAccessToken(payload: JwtPayload, jti: string): Promise<string> {
    return this.jwtService.signAsync(
      { ...payload, jti },
      {
        secret: this.jwtConfiguration.accessSecret,
        expiresIn: this.jwtConfiguration.accessExpirationTime,
        jwtid: jti,
      },
    );
  }

  private signRefreshToken(payload: JwtPayload, jti: string): Promise<string> {
    return this.jwtService.signAsync(
      { ...payload, jti },
      {
        secret: this.jwtConfiguration.refreshSecret,
        expiresIn: this.jwtConfiguration.refreshExpirationTime,
        jwtid: jti,
      },
    );
  }
}
