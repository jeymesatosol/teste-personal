import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { NodeEnv } from '../config/env.validation';

/**
 * Logs estruturados com Pino + correlation id (DAT §10.1, RNF005). Em dev usa
 * pino-pretty; em prod emite JSON. Redige campos sensíveis (senha, token).
 */
@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isDev = config.get<string>('NODE_ENV', NodeEnv.development) === String(NodeEnv.development);
        return {
          pinoHttp: {
            genReqId: (req, res) => {
              const existente = (req.headers['x-request-id'] as string) ?? randomUUID();
              res.setHeader('x-request-id', existente);
              return existente;
            },
            level: isDev ? 'debug' : 'info',
            transport: isDev ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
            redact: {
              paths: ['req.headers.authorization', 'req.body.senha', 'req.body.password', '*.senhaHash'],
              censor: '[REDACTED]',
            },
            autoLogging: { ignore: (req) => req.url === '/health' },
          },
        };
      },
    }),
  ],
})
export class LoggingModule {}
