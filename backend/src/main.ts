import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Logs estruturados via Pino (DAT §10.1).
  app.useLogger(app.get(Logger));

  // Libera o frontend (porta de dev distinta) a consumir a API.
  app.enableCors();

  // Validação server-side global (DAT §4.4): só campos do DTO, com coerção de tipo.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // OpenAPI (DAT §10) — exploração e contrato com o frontend.
  const docConfig = new DocumentBuilder()
    .setTitle('Personal Sound API')
    .setDescription('API administrativa e player do Personal Sound (MVP).')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, docConfig));

  // PORT vem do ambiente (default 3000); escuta em 0.0.0.0 para o container.
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
