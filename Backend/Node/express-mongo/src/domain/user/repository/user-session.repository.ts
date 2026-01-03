import { Collection } from 'mongodb';
import { getMongoClient } from '@/database/mongodb';
import { UserSession } from '@/domain/user/models/user-session.model';
import logger from '@/utils/logger';
import { DateUtil } from '@/utils/date.util';

export class UserSessionRepository {
  static collection: Collection<UserSession>;

  static async initialize() {
    const client = await getMongoClient();
    this.collection = client.db().collection('user_sessions');

    // Create indexes
    await this.collection.createIndex({ id: 1 }, { unique: true });
    await this.collection.createIndex({ userId: 1 });
    await this.collection.createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 },
    );

    logger.info('UserSessionRepository initialized');
  }

  static async insertOne(session: UserSession): Promise<UserSession> {
    if (!session.id) {
      throw new Error('session.id is required');
    }
    try {
      await this.collection.insertOne(session);
      return session;
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new Error(`Session already exists`);
      }
      throw error;
    }
  }

  static async findOneById(id: string): Promise<UserSession | null> {
    return this.collection.findOne({ id, expiresAt: { $gt: DateUtil.now() } });
  }

  static async findOneByUserId(userId: string): Promise<UserSession[]> {
    return this.collection
      .find({ userId, expiresAt: { $gt: DateUtil.now() } })
      .toArray();
  }

  static async findOne(
    filter: Partial<UserSession>,
  ): Promise<UserSession | null> {
    return this.collection.findOne({
      ...filter,
      expiresAt: { $gt: DateUtil.now() },
    });
  }

  static async updateOne(
    id: string,
    updates: Partial<UserSession>,
  ): Promise<UserSession> {
    const result = await this.collection.findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: DateUtil.now() } },
      { returnDocument: 'after' },
    );
    if (!result) {
      throw new Error(`Session with id ${id} not found`);
    }
    return result;
  }

  static async deleteOne(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ id });
    return result.deletedCount === 1;
  }

  static async deleteManyByUserId(userId: string): Promise<number> {
    const result = await this.collection.deleteMany({ userId });
    return result.deletedCount;
  }

  static async deleteExpiredSessions(): Promise<number> {
    const result = await this.collection.deleteMany({
      expiresAt: { $lte: DateUtil.now() },
    });
    return result.deletedCount;
  }
}
