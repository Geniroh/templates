import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

const title = 'API Documentation';
const description = 'API documentation.';

export const SwaggerConfig = (app: INestApplication, apiVersion = '1.0') => {
  const options = new DocumentBuilder()
    .setTitle(title)
    .setDescription(description)
    .setVersion(apiVersion)
    .build();

  const document = SwaggerModule.createDocument(app, options);

  SwaggerModule.setup(`/swagger`, app, document);
};
