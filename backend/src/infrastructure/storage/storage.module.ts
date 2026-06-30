import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STORAGE_PORT } from '../../application/ports/storage.port';
import { StorageDriver } from '../config/env.validation';
import { LocalStorageService } from './local-storage.service';
import { S3StorageService } from './s3-storage.service';

/**
 * Seleciona o adaptador de storage conforme STORAGE_DRIVER (local | s3).
 * Exporta sob o token STORAGE_PORT para os casos de uso (DAT §4.2).
 */
@Global()
@Module({
  providers: [
    LocalStorageService,
    S3StorageService,
    {
      provide: STORAGE_PORT,
      inject: [ConfigService, LocalStorageService, S3StorageService],
      useFactory: (config: ConfigService, local: LocalStorageService, s3: S3StorageService) =>
        config.get<string>('STORAGE_DRIVER') === StorageDriver.s3 ? s3 : local,
    },
  ],
  exports: [STORAGE_PORT],
})
export class StorageModule {}
