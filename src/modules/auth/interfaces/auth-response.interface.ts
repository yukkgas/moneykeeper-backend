import type { Tokens } from '@/modules/token/interfaces/tokens.interface';
import type { User } from '@/modules/user/interfaces/user.interface';

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}

export interface AuthResponseWithoutRefreshToken {
  user: User;
  accessToken: string;
}
