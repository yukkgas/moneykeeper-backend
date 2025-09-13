import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { User } from '@prisma/client';
import { UserService } from '../user/user.service';
import { TokenService } from '../token/token.service';

const mockUserService = {
  createUser: jest.fn(),
};

const mockTokenService = {
  generateTokens: jest.fn(),
};

const mockRegisterDto: RegisterDto = {
  email: 'test@example.com',
  username: 'testuser',
  password: 'password123',
};

const mockUser: User = {
  id: 'user-id-123',
  email: 'test@example.com',
  username: 'testuser',
  passwordHash: 'hashedpassword',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
};

describe('AuthService', () => {
  let service: AuthService;
  let userService: UserService;
  let tokenService: TokenService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: TokenService,
          useValue: mockTokenService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    tokenService = module.get<TokenService>(TokenService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should successfully register a user and return user and tokens', async () => {
      (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
      (tokenService.generateTokens as jest.Mock).mockResolvedValue(mockTokens);

      const result = await service.register(mockRegisterDto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(userService.createUser).toHaveBeenCalledWith(mockRegisterDto);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(tokenService.generateTokens).toHaveBeenCalledWith({
        userId: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
      });

      expect(result).toEqual({
        user: mockUser,
        access_token: mockTokens.accessToken,
        refresh_token: mockTokens.refreshToken,
      });
    });

    it('should throw a ConflictException if the user already exists', async () => {
      const prismaError = new PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'x.x.x',
      });
      (userService.createUser as jest.Mock).mockRejectedValue(prismaError);

      await expect(service.register(mockRegisterDto)).rejects.toThrow(
        new ConflictException('User with this email already exists.'),
      );
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(tokenService.generateTokens).not.toHaveBeenCalled();
    });

    it('should throw an InternalServerErrorException for other errors', async () => {
      const genericError = new Error('Something went wrong');
      (userService.createUser as jest.Mock).mockRejectedValue(genericError);

      await expect(service.register(mockRegisterDto)).rejects.toThrow(
        new InternalServerErrorException('Failed to register user.'),
      );

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(tokenService.generateTokens).not.toHaveBeenCalled();
    });
  });
});
