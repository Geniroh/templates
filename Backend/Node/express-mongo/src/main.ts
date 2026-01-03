import { Api } from '@/deployables/api';
import { getMongoClient, closeConnection } from '@/database/mongodb';
import { JobScheduler } from '@/jobs';
import logger from '@/utils/logger';

async function main() {
  try {
    console.log('🚀 Starting Application...\n');

    // Connect to MongoDB
    await getMongoClient();

    // Start the API service
    const api = new Api();
    await api.start();

    // Start scheduled jobs
    const jobScheduler = JobScheduler.getInstance();
    await jobScheduler.startAll();
    logger.info('Job scheduler started successfully');

    // Graceful shutdown
    const gracefulShutdown = async () => {
      console.log('\n⚠️  Shutting down gracefully...');

      // Stop all scheduled jobs
      jobScheduler.stopAll();

      // Close database connection
      await closeConnection();
      process.exit(0);
    };

    process.on('SIGINT', gracefulShutdown);
    process.on('SIGTERM', gracefulShutdown);
  } catch (error) {
    console.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

main();
