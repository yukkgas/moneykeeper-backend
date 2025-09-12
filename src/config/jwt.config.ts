import { registerAs } from '@nestjs/config';

interface JwtConfig {
  accessSecret: string;
  accessExpirationTime: string;
  refreshSecret: string;
  refreshExpirationTime: string;
}

export default registerAs(
  'jwt',
  (): JwtConfig => ({
    accessSecret: process.env.JWT_ACCESS_SECRET as string,
    accessExpirationTime: process.env.JWT_ACCESS_EXPIRATION_TIME as string,
    refreshSecret: process.env.JWT_REFRESH_SECRET as string,
    refreshExpirationTime: process.env.JWT_REFRESH_EXPIRATION_TIME as string,
  }),
);
