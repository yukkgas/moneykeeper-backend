export interface User {
  id: string;
  username: string;
  email: string;
}

export interface UserWithPasswordHash extends User {
  passwordHash: string;
}
