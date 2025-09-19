import { Injectable } from '@nestjs/common';
import jwtConfig from '@/config/jwt.config';
import { type ConfigType } from '@nestjs/config';
import { Response } from 'express';
import ms from 'ms';
import { type DurationString } from '@/common/types/duration-string.type';

@Injectable()
export class CookiesService {
  constructor(private readonly jwtConfiguration: ConfigType<typeof jwtConfig>) {}

  setRefreshTokenCookie(response: Response, refreshToken: string): void {
    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: 'strict' as const,
      maxAge: ms(this.jwtConfiguration.refreshExpirationTime as DurationString),
    };

    response.cookie('refreshToken', refreshToken, cookieOptions);
  }

  clearRefreshTokenCookie(response: Response): void {
    response.clearCookie('refreshToken');
  }
}
