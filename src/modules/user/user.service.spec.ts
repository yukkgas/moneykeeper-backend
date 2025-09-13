import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../../prisma/prisma.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User } from './interfaces/user.interface';

const mockHashingService = {
  hashData: jest.fn(),
};

const mockPrismaService = {
  user: {
    create: jest.fn(),
  },
};

describe('UserService', () => {
  let service: UserService;
  let prisma: PrismaService;
  let hashingService: HashingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: HashingService,
          useValue: mockHashingService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prisma = module.get<PrismaService>(PrismaService);
    hashingService = module.get<HashingService>(HashingService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createUser', () => {
    it('should hash the password and create a new user', async () => {
      const createUserData: CreateUserData = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'plainTextPassword123',
      };

      const hashedPassword = 'a-very-secure-hashed-password';
      mockHashingService.hashData.mockResolvedValue(hashedPassword);
      const expectedUser: User = {
        id: 'user-id-abc-123',
        email: 'test@example.com',
        username: 'testuser',
      };
      mockPrismaService.user.create.mockResolvedValue(expectedUser);

      const result = await service.createUser(createUserData);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(hashingService.hashData).toHaveBeenCalledTimes(1);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(hashingService.hashData).toHaveBeenCalledWith(createUserData.password);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: createUserData.email,
          username: createUserData.username,
          passwordHash: hashedPassword,
        },
        select: { id: true, username: true, email: true },
      });

      expect(result).toEqual(expectedUser);
    });
  });
});
