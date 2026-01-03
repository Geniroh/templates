import { DataSource, DataSourceOptions } from 'typeorm';
import { SeederOptions } from 'typeorm-extension';

const baseConfig = {
  type: (process.env.DATABASE_TYPE || 'postgres') as any,
  logging: process.env.NODE_ENV !== 'production',
  // Keep paths relative to this file
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
  synchronize: false, // Always false when using migrations

  seeds: [__dirname + '/seeds/**/*{.ts,.js}'],
  factories: [__dirname + '/factories/**/*{.ts,.js}'],
};

const databaseUrl = process.env.DATABASE_URL;

const options: DataSourceOptions & SeederOptions = databaseUrl
  ? ({
      ...baseConfig,
      url: databaseUrl,
    } as DataSourceOptions)
  : ({
      ...baseConfig,
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      username: process.env.DATABASE_USERNAME || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'postgres',
      database: process.env.DATABASE_NAME || 'nestjs_db',
    } as DataSourceOptions);

export const AppDataSource = new DataSource(options);
