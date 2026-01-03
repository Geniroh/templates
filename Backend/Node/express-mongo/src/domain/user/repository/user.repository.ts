import { Collection } from 'mongodb';
import { getMongoClient } from '@/database/mongodb';
import { User } from '../models/user.model';
import logger from '@/utils/logger';
import { DateUtil } from '@/utils/date.util';

export class UserRepository {
  static collection: Collection<User>;

  static async initialize() {
    const client = await getMongoClient();
    this.collection = client.db().collection('users');

    await this.collection.createIndex({ id: 1 }, { unique: true });
    await this.collection.createIndex({ email: 1 });

    logger.info('UserRepository initialized');
  }

  static async insertOne(user: User): Promise<User> {
    if (!user.id) {
      throw new Error('user.id is required');
    }
    try {
      await this.collection.insertOne(user);
      return user;
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new Error(
          `User with email ${user.email} already exists in organization`,
        );
      }
      throw error;
    }
  }

  static async findOneById(id: string): Promise<User | null> {
    return this.collection.findOne({ id });
  }

  static async findOneByGoogleId(googleId: string): Promise<User | null> {
    return this.collection.findOne({ googleId });
  }

  static async findManyByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) return [];
    return this.collection.find({ id: { $in: ids } }).toArray();
  }

  static async findOneByEmail(email: string): Promise<User | null> {
    return this.collection.findOne({ email });
  }

  static async findOne(filter: Partial<User>): Promise<User | null> {
    return this.collection.findOne(filter);
  }

  static async findAll(): Promise<User[]> {
    return this.collection.find().sort({ createdAt: -1 }).toArray();
  }

  static async updateOne(id: string, updates: Partial<User>): Promise<User> {
    const result = await this.collection.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: DateUtil.now() } },
      { returnDocument: 'after' },
    );
    if (!result) {
      throw new Error(`User with id ${id} not found`);
    }
    return result;
  }

  static async deleteOne(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ id });
    return result.deletedCount === 1;
  }
}
