import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config();

  const rawPort = process.env.PORT;

  if (!rawPort || !/^\d+$/.test(rawPort)) {
    throw new Error(
      'Invalid PORT format. Must be a positive integer string (example: PORT=3000)',
    );
  }

  const port = Number(rawPort);

  if (port <= 0) {
    throw new Error('PORT must be greater than 0');
  }

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(port);

  console.log(`🚀 Server running on http://localhost:${port}`);
}

bootstrap();