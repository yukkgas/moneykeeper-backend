import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

type UserPayload = {
  sub: string;
  email: string;
};

interface RequestWithUser extends Request {
  user: UserPayload;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserPayload => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);
