import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const logger = new Logger('SwaggerGenerator');
  const host = await config.get('app.http.host');
  const port = await config.get('app.http.port');
  const corsConfig = await config.get('app.cors');

  app.use(bodyParser.json());
  logger.log(`API Gateway is running on host ${host} and port ${port}`);
  await app.listen(port);
}
bootstrap();
