export interface JwtPayload {
  sub: string;
  username: string;
  email: string;
}

export type JwtRefreshPayload = JwtPayload & {
  jti: string;
};

export interface RefreshStrategyResult {
  id: string;
  jti: string;
}
