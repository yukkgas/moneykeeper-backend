export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
  };

  access_token: string;
  refresh_token: string;
}
