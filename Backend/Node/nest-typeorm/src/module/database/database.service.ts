import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class DatabaseConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const baseConfig = {
      type: this.configService.get<string>('DATABASE_TYPE', 'postgres') as any,
      logging:
        this.configService.get<string>('NODE_ENV', 'development') !==
        'production',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
      synchronize: false,
    };

    const databaseUrl = this.configService.get<string>('DATABASE_URL');

    if (databaseUrl) {
      return {
        ...baseConfig,
        url: databaseUrl,
      };
    }

    return {
      ...baseConfig,
      host: this.configService.get<string>('DATABASE_HOST', 'localhost'),
      port: this.configService.get<number>('DATABASE_PORT', 5432),
      username: this.configService.get<string>('DATABASE_USERNAME', 'postgres'),
      password: this.configService.get<string>('DATABASE_PASSWORD', 'postgres'),
      database: this.configService.get<string>('DATABASE_NAME', 'nestjs_db'),
    };
  }
}
