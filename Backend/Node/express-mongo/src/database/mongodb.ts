import { MongoClient, Db } from 'mongodb';
import { ConfigService } from '@/config-service';
import { DateUtil } from '@/utils/date.util';
import logger from '@/utils/logger';

const configService = ConfigService.getInstance();
const config = configService.config;

let mongoClient: MongoClient | null = null;
let database: Db | null = null;

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

export async function getMongoClient(): Promise<MongoClient> {
  if (mongoClient) {
    return mongoClient;
  }

  let retries = 0;
  while (retries < MAX_RETRIES) {
    try {
      logger.info(
        {
          action: 'connection_attempt',
          attempt: retries + 1,
          maxRetries: MAX_RETRIES,
          timestamp: DateUtil.now(),
        },
        'Attempting to connect to MongoDB...',
      );

      mongoClient = new MongoClient(config.MONGODB_URI);
      await mongoClient.connect();

      logger.info('MongoDB connected successfully');
      return mongoClient;
    } catch (error) {
      retries++;
      logger.error(
        error,
        `Failed to connect to MongoDB (attempt ${retries}/${MAX_RETRIES}):`,
      );

      if (retries >= MAX_RETRIES) {
        throw new Error(
          `Failed to connect to MongoDB after ${MAX_RETRIES} attempts`,
        );
      }

      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }

  throw new Error('Failed to connect to MongoDB');
}

export async function getDatabase(): Promise<Db> {
  if (database) {
    return database;
  }

  const client = await getMongoClient();
  database = client.db();
  return database;
}

export async function closeConnection(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    database = null;
    logger.info('MongoDB connection closed');
  }
}
