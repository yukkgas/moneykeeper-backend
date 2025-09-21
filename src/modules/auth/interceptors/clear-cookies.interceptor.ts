import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Response } from 'express';
import { CookiesService } from '@/common/cookies/cookies.service';
import { map } from 'rxjs/operators';

@Injectable()
export class ClearCookiesInterceptor implements NestInterceptor {
  constructor(private readonly cookiesService: CookiesService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<void> {
    const response = context.switchToHttp().getResponse<Response>();
    this.cookiesService.clearRefreshTokenCookie(response);
    
    return next.handle().pipe(
      map(() => { 
        return undefined;
      })
    );
  }
}