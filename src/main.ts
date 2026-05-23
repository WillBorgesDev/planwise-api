import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe, VersioningType } from '@nestjs/common';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import { initializeTransactionalContext } from 'typeorm-transactional';

import { AppModule } from './app/app.module';
import { swaggerInitialize } from './config/swagger.config';
import { HttpExceptionFilter } from './core/exceptions/http.exception';

async function bootstrap() {
  initializeTransactionalContext();

  const app = await NestFactory.create(AppModule, {
    cors: true,
    bufferLogs: false,
  });

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useLogger(app.get(Logger));
  app.useGlobalInterceptors(new LoggerErrorInterceptor());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  app.enableVersioning({ type: VersioningType.URI });

  swaggerInitialize(app);

  await app.listen(3000);
}
bootstrap();
