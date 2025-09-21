import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';
import { AuthResponse, AuthResponseWithoutRefresh } from '../types/auth.types';
import { CookiesService } from '@/common/cookies/cookies.service';

@Injectable()
export class AuthResponseInterceptor implements NestInterceptor {
  constructor(private readonly cookiesService: CookiesService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<AuthResponseWithoutRefresh> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((authResponse: AuthResponse) => {
        this.cookiesService.setRefreshTokenCookie(response, authResponse.tokens.refreshToken);

        return {
          user: authResponse.user,
          accessToken: authResponse.tokens.accessToken,
        };
      }),
    );
  }
}
