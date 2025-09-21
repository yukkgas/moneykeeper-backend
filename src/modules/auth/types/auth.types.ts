import type { Tokens } from '@/modules/token/types/tokens.types';
import type { User } from '@/modules/user/types/user.types';

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}

export interface AuthResponseWithoutRefresh {
  user: User;
  accessToken: string;
}
