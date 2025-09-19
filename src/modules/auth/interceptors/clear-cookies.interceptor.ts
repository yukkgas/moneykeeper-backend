import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import type { Observable } from 'rxjs';
import type { Response } from 'express';
import type { CookiesService } from 'src/common/cookies/cookies.service';
import { map } from 'rxjs/operators';

export class ClearCookiesInterceptor implements NestInterceptor {
  constructor(private readonly cookiesService: CookiesService) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<void> {
    const response = context.switchToHttp().getResponse<Response>();
    this.cookiesService.clearRefreshTokenCookie(response);
    return next.handle().pipe(map(() => void 0));
  }
}
