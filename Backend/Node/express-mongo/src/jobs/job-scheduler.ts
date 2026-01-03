import * as cron from 'node-cron';
import logger from '@/utils/logger';
import { DateUtil } from '@/utils/date.util';

interface JobMetadata {
  name: string;
  cronExpression: string;
  createdAt: Date;
  lastRun: Date | null;
  enabled: boolean;
}

export interface JobInfo {
  name: string;
  cronExpression: string;
  createdAt: Date;
  lastRun: Date | null;
  enabled: boolean;
}

export class JobScheduler {
  private static instance: JobScheduler;
  private jobs: Map<string, cron.ScheduledTask> = new Map();
  private jobMetadata: Map<string, JobMetadata> = new Map();

  private constructor() {}

  static getInstance(): JobScheduler {
    if (!JobScheduler.instance) {
      JobScheduler.instance = new JobScheduler();
    }
    return JobScheduler.instance;
  }

  async startAll(): Promise<void> {
    const startTime = DateUtil.now();

    try {
      logger.info(
        {
          action: 'start_all',
          startedAt: startTime,
        },
        'JobScheduler: Initializing scheduled jobs...',
      );

      const duration = DateUtil.diffMs(startTime, DateUtil.now());

      logger.info(
        {
          action: 'started_all',
          totalJobs: this.jobs.size,
          durationMs: duration,
        },
        `JobScheduler: ${this.jobs.size} job(s) scheduled successfully`,
      );
    } catch (error: any) {
      logger.error(
        {
          action: 'start_all_failed',
          error: {
            message: error.message,
            stack: error.stack,
          },
        },
        'JobScheduler: Failed to initialize jobs',
      );
      throw error;
    }
  }

  async runJobImmediately(jobName: string): Promise<void> {
    const startTime = DateUtil.now();

    logger.info(
      {
        jobName,
        action: 'manual_run_start',
        startedAt: startTime,
      },
      `JobScheduler: Running ${jobName} immediately`,
    );

    try {
      const job = this.jobs.get(jobName);

      if (!job) {
        logger.warn(
          {
            jobName,
            availableJobs: Array.from(this.jobs.keys()),
          },
          `JobScheduler: Unknown job name: ${jobName}`,
        );
        throw new Error(`Unknown job name: ${jobName}`);
      }

      const endTime = DateUtil.now();
      const duration = DateUtil.diffMs(startTime, endTime);

      const metadata = this.jobMetadata.get(jobName);
      if (metadata) {
        metadata.lastRun = endTime;
      }

      logger.info(
        {
          jobName,
          action: 'manual_run_complete',
          completedAt: endTime,
          durationMs: duration,
          status: 'success',
        },
        `JobScheduler: ${jobName} completed successfully`,
      );
    } catch (error: any) {
      const endTime = DateUtil.now();
      const duration = DateUtil.diffMs(startTime, endTime);

      logger.error(
        {
          jobName,
          action: 'manual_run_failed',
          durationMs: duration,
          error: {
            message: error.message,
            stack: error.stack,
          },
        },
        `JobScheduler: Failed to run ${jobName} immediately`,
      );

      throw error;
    }
  }

  stopJob(jobName: string): void {
    const job = this.jobs.get(jobName);
    const metadata = this.jobMetadata.get(jobName);

    if (!job) {
      logger.warn(
        {
          jobName,
          availableJobs: Array.from(this.jobs.keys()),
        },
        `JobScheduler: Job not found`,
      );
      return;
    }

    job.stop();
    this.jobs.delete(jobName);

    if (metadata) {
      metadata.enabled = false;
      this.jobMetadata.delete(jobName);
    }

    logger.info(
      {
        jobName,
        stoppedAt: DateUtil.now(),
      },
      `JobScheduler: Stopped job`,
    );
  }

  stopAll(): void {
    const stopTime = DateUtil.now();

    logger.info(
      {
        action: 'stopping_all',
        totalJobs: this.jobs.size,
        stoppedAt: stopTime,
      },
      'JobScheduler: Stopping all scheduled jobs',
    );

    let stoppedCount = 0;

    this.jobs.forEach((job, name) => {
      job.stop();
      const metadata = this.jobMetadata.get(name);
      if (metadata) {
        metadata.enabled = false;
      }
      stoppedCount++;
    });

    this.jobs.clear();
    this.jobMetadata.clear();

    const duration = DateUtil.diffMs(stopTime, DateUtil.now());

    logger.info(
      {
        action: 'stopped_all',
        totalJobs: stoppedCount,
        durationMs: duration,
      },
      `JobScheduler: All jobs stopped`,
    );
  }

  getActiveJobs(): JobInfo[] {
    return Array.from(this.jobMetadata.values()).map((metadata) => ({
      name: metadata.name,
      cronExpression: metadata.cronExpression,
      createdAt: metadata.createdAt,
      lastRun: metadata.lastRun,
      enabled: metadata.enabled,
    }));
  }

  getJobStatus(jobName: string): JobInfo | null {
    const metadata = this.jobMetadata.get(jobName);
    if (!metadata) return null;

    return {
      name: metadata.name,
      cronExpression: metadata.cronExpression,
      createdAt: metadata.createdAt,
      lastRun: metadata.lastRun,
      enabled: metadata.enabled,
    };
  }
}
