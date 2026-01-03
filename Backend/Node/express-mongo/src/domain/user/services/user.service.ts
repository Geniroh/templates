import { UserRepository } from '@/domain/user/repository/user.repository';
import { User } from '@/domain/user/models/user.model';
import { randomUUID } from 'crypto';
import logger from '@/utils/logger';
import { CreateUserDto } from '@/domain/user/dto/create-user.dto';
import { DateUtil } from '@/utils/date.util';

export class UserService {
  async findByEmail(email: string): Promise<User | null> {
    try {
      const emailToLowercase = email.toLowerCase();
      const user = await UserRepository.findOne({
        email: emailToLowercase,
      });

      return user;
    } catch (error) {
      logger.error(error, 'Error: UserService.findByEmail');
      throw error;
    }
  }

  async findById(userId: string): Promise<User | null> {
    try {
      const user = await UserRepository.findOneById(userId);
      return user;
    } catch (error) {
      logger.error(error, 'Error: UserService.findById');
      throw error;
    }
  }

  async create(userData: CreateUserDto): Promise<User> {
    try {
      const emailToLowercase = userData.email.toLowerCase();
      const newUser = await UserRepository.insertOne({
        id: randomUUID(),
        ...userData,
        email: emailToLowercase,
        authProvider: userData.authProvider || 'local',
        emailVerified: userData.emailVerified || false,
        createdAt: DateUtil.now(),
        updatedAt: DateUtil.now(),
      });
      return newUser;
    } catch (error) {
      logger.error(error, 'Error: UserService.create');
      throw error;
    }
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    try {
      const user = await UserRepository.findOneByGoogleId(googleId);
      return user;
    } catch (error) {
      logger.error(error, 'Error: UserService.findByGoogleId');
      throw error;
    }
  }

  async update(userId: string, updateData: Partial<User>): Promise<User> {
    try {
      const existingUser = await UserRepository.findOneById(userId);
      if (!existingUser) {
        throw new Error('User not found');
      }
      const updatedUser: User = {
        ...existingUser,
        ...updateData,
        updatedAt: DateUtil.now(),
      };
      await UserRepository.collection.updateOne(
        { id: userId },
        { $set: updatedUser },
      );
      return updatedUser;
    } catch (error) {
      logger.error(error, 'Error: UserService.update');
      throw error;
    }
  }
}
