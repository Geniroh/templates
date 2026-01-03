import pino from 'pino';
import { DateUtil } from '@/utils/date.util';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',

  base: {
    pid: false,
  },

  timestamp: () =>
    `,"time":"${DateUtil.nowDayjs().format('YYYY-MM-DD HH:mm:ss.SSS')}"`,

  formatters: {
    level(label) {
      return { level: label };
    },
  },

  transport:
    process.env.NODE_ENV !== 'production'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: false,
            ignore: 'pid,hostname',
            messageFormat: '{level} | {msg}',
          },
        }
      : undefined,
});

export default logger;
