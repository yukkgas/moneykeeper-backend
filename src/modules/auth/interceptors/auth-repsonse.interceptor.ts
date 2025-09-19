import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import {
  AuthResponse,
  AuthResponseWithoutRefreshToken,
} from '../interfaces/auth-response.interface';
import { Response } from 'express';
import { map } from 'rxjs/operators';
import { TokenService } from '@/modules/token/token.service';

@Injectable()
export class AuthResponseInterceptor implements NestInterceptor {
  constructor(private readonly tokenService: TokenService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<AuthResponseWithoutRefreshToken> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((authResponse: AuthResponse) => {
        this.tokenService.setRefreshTokenCookie(response, authResponse.tokens.refreshToken);

        return {
          user: authResponse.user,
          accessToken: authResponse.tokens.accessToken,
        };
      }),
    );
  }
}
