import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';
import { validateEnv } from './env.validation';

/**
 * Configuração global. Carrega o .env da raiz do monorepo (fonte única —
 * DAT §9.3) e valida o schema na inicialização. Em container as variáveis
 * vêm do ambiente (compose) e têm prioridade sobre o arquivo.
 */
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: [join(process.cwd(), '..', '.env'), join(process.cwd(), '.env')],
      validate: validateEnv,
    }),
  ],
})
export class AppConfigModule {}
