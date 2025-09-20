export interface JwtPayload {
  sub: string;
  username: string;
  email: string;
}

export interface JwtRefreshPayload extends JwtPayload {
  jti: string;
}
