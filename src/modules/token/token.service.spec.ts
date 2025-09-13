import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigType } from '@nestjs/config';
import { TokenService } from './token.service';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import jwtConfig from '../../config/jwt.config';

const mockJwtService = {
  signAsync: jest.fn(),
};

const mockJwtConfiguration: ConfigType<typeof jwtConfig> = {
  accessSecret: 'test_access_secret',
  accessExpirationTime: '15m',
  refreshSecret: 'test_refresh_secret',
  refreshExpirationTime: '7d',
};

describe('TokenService', () => {
  let service: TokenService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: jwtConfig.KEY,
          useValue: mockJwtConfiguration,
        },
      ],
    }).compile();

    service = module.get<TokenService>(TokenService);
    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateTokens', () => {
    it('should generate and return access and refresh tokens', async () => {
      const payload: JwtPayload = {
        userId: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
      };

      const mockAccessToken = 'mock.access.token';
      const mockRefreshToken = 'mock.refresh.token';

      mockJwtService.signAsync
        .mockResolvedValueOnce(mockAccessToken)
        .mockResolvedValueOnce(mockRefreshToken);

      mockJwtService.signAsync
        .mockResolvedValueOnce(mockAccessToken)
        .mockResolvedValueOnce(mockRefreshToken);

      const result = await service.generateTokens(payload);
      expect(result).toEqual({
        accessToken: mockAccessToken,
        refreshToken: mockRefreshToken,
      });

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(1, payload, {
        secret: mockJwtConfiguration.accessSecret,
        expiresIn: mockJwtConfiguration.accessExpirationTime,
      });

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(2, payload, {
        secret: mockJwtConfiguration.refreshSecret,
        expiresIn: mockJwtConfiguration.refreshExpirationTime,
      });
    });
  });
});
