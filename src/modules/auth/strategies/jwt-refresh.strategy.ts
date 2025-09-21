import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Request } from 'express';
import { UserService } from 'src/modules/user/user.service';
import { TokenService } from 'src/modules/token/token.service';
import jwtConfig from '@/config/jwt.config';
import { JwtRefreshPayload, RefreshStrategyResult } from '@/modules/token/types/jwt.types';
import { RequestWithCookies } from '@/modules/token/types/request.types';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: (req: Request) => {
        const requestWithCookies = req as RequestWithCookies;
        return requestWithCookies.cookies.refreshToken ?? null;
      },
      secretOrKey: jwtConfiguration.refreshSecret,
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  async validate(request: Request, payload: JwtRefreshPayload): Promise<RefreshStrategyResult> {
    const requestWithCookies = request as RequestWithCookies;
    const refreshToken = requestWithCookies.cookies.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    try {
      await this.tokenService.validateRefreshToken(refreshToken, payload.jti, payload.sub);
      return { id: payload.sub, jti: payload.jti };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
