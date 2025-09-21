export interface User {
  id: string;
  username: string;
  email: string;
}

export type UserWithPasswordHash = User & {
  passwordHash: string;
};
