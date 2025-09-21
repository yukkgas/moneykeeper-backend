import type { Request } from 'express';

export type RequestWithCookies = Request & {
  cookies: {
    refreshToken?: string;
    [key: string]: string | undefined;
  };
};
