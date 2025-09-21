import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { type ConfigType } from '@nestjs/config';
import jwtConfig from '@/config/jwt.config';
import { JwtPayload } from '@/modules/token/types/jwt.types';
import { UserService } from '@/modules/user/user.service';
import { User } from '@/modules/user/types/user.types';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtConfiguration.accessSecret,
      ignoreExpiration: false,
    });
  }

  validate(payload: JwtPayload): Promise<User> {
    return this.userService.findUserById(payload.sub);
  }
}
