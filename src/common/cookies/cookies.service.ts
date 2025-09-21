import { Inject, Injectable } from '@nestjs/common';
import * as config from '@nestjs/config';
import { type Response } from 'express';
import jwtConfig from '../../config/jwt.config';
import { DurationString } from '../types/duration-string.type';
import ms from 'ms';

@Injectable()
export class CookiesService {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: config.ConfigType<typeof jwtConfig>,
  ) {}

  setRefreshTokenCookie(res: Response, refreshToken: string) {
    const maxAge = ms(this.jwtConfiguration.refreshExpirationTime as DurationString);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: this.jwtConfiguration.nodeEnv === 'production',
      sameSite: 'strict',
      maxAge: maxAge,
    });
  }

  clearRefreshTokenCookie(res: Response) {
    res.clearCookie('refreshToken');
  }
}
