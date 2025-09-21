import { registerAs } from '@nestjs/config';

function getEnvVar(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable "${key}" is not set.`);
  }
  return value;
}

export default registerAs('jwt', () => ({
  accessSecret: getEnvVar('JWT_ACCESS_SECRET'),
  accessExpirationTime: getEnvVar('JWT_ACCESS_EXPIRATION_TIME'),
  refreshSecret: getEnvVar('JWT_REFRESH_SECRET'),
  refreshExpirationTime: getEnvVar('JWT_REFRESH_EXPIRATION_TIME'),
  nodeEnv: getEnvVar('NODE_ENV'),
}));
