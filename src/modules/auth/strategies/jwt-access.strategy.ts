import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { type ConfigType } from '@nestjs/config';
import jwtConfig from '@/config/jwt.config';
import { JwtPayload } from '@/modules/token/interfaces/jwt-payload.interface';
import { UserService } from '@/modules/user/user.service';
import { User } from '@/modules/user/interfaces/user.interface';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly userService: UserService,
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtConfiguration.accessSecret,
      ignoreExpiration: false,
    });
  }

  validate(payload: JwtPayload): Promise<User> {
    return this.userService.findUserById(payload.userId);
  }
}
