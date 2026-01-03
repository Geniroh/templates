import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';
import * as bodyParser from 'body-parser';
import validationOptions from './config/validation.config';
import { SwaggerConfig } from './config/swagger.config';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { HttpExceptionFilter } from './common/http';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>('PORT', 8080);

  app.use(helmet());
  app.use(compression());
  app.use(bodyParser.json({ limit: '1mb' }));
  app.use(bodyParser.urlencoded({ extended: true }));

  app.setGlobalPrefix(configService.get('API_PREFIX', 'api'), {
    exclude: ['/', '/health', '/swagger'],
  });

  app.enableVersioning({
    type: VersioningType.URI,
  });

  app.enableCors();

  // Register global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(new ValidationPipe(validationOptions));

  SwaggerConfig(app, configService.get('API_VERSION', '1.0'));

  await app.listen(port);
  return port;
}
bootstrap().then((port: number) => {
  Logger.log(`Application running on port: ${port}`, 'Main');
});
