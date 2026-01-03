import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

// Lagos, Nigeria timezone (UTC+01:00 - West Africa Time)
const DEFAULT_TIMEZONE = 'Africa/Lagos';

export class DateUtil {
  static now(): Date {
    return dayjs().tz(DEFAULT_TIMEZONE).toDate();
  }

  static from(value: string | Date): Date {
    return dayjs(value).tz(DEFAULT_TIMEZONE).toDate();
  }

  static addDays(days: number): Date {
    return dayjs().tz(DEFAULT_TIMEZONE).add(days, 'day').toDate();
  }

  static subtractDays(days: number): Date {
    return dayjs().tz(DEFAULT_TIMEZONE).subtract(days, 'day').toDate();
  }

  static addMinutes(minutes: number): Date {
    return dayjs().tz(DEFAULT_TIMEZONE).add(minutes, 'minute').toDate();
  }

  static toUTC(date: Date): Date {
    return dayjs(date).utc().toDate();
  }

  static nowDayjs() {
    return dayjs().tz(DEFAULT_TIMEZONE);
  }

  static toDayjs(value: string | Date) {
    return dayjs(value).tz(DEFAULT_TIMEZONE);
  }

  static diffMs(start: Date, end: Date): number {
    return end.getTime() - start.getTime();
  }

  static nowTimestamp(): number {
    return this.now().getTime();
  }
}
