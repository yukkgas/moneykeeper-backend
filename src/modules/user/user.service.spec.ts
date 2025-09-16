import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../../prisma/prisma.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { CreateUserData } from './interfaces/create-user.interface';
import { User } from './interfaces/user.interface';
import { NotFoundException } from '@nestjs/common';

const mockHashingService = {
  hashData: jest.fn(),
};

const mockPrismaService = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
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

  describe('findUserById', () => {
    it('should find and return a user if they exist', async () => {
      const userId = 'user-id-abc-123';
      const expectedUser: User = {
        id: userId,
        email: 'found@example.com',
        username: 'founduser',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(expectedUser);

      const result = await service.findUserById(userId);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: { id: true, username: true, email: true },
      });

      expect(result).toEqual(expectedUser);
    });

    it('should throw NotFoundException if the user does not exist', async () => {
      const userId = 'non-existent-user-id';

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.findUserById(userId)).rejects.toThrow(NotFoundException);

      await expect(service.findUserById(userId)).rejects.toThrow(
        `User with ID "${userId}" not found`,
      );

      // Verify that the prisma method was still called
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: { id: true, username: true, email: true },
      });
    });
  });
});