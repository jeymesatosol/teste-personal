import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Libera o frontend (porta de dev distinta) a consumir a API.
  app.enableCors();

  // PORT vem do ambiente (default 3000); escuta em 0.0.0.0 para o container.
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
