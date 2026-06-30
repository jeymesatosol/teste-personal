import { plainToInstance, Transform } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MinLength, validateSync, ValidateIf } from 'class-validator';

export enum NodeEnv {
  development = 'development',
  test = 'test',
  homologation = 'homologation',
  production = 'production',
}

export enum StorageDriver {
  local = 'local',
  s3 = 's3',
}

/**
 * Schema das variáveis de ambiente validado na inicialização (DAT §9.3).
 * Falha cedo e com mensagem clara se faltar segredo ou houver valor inválido.
 */
export class EnvVars {
  @IsEnum(NodeEnv)
  @IsOptional()
  NODE_ENV: NodeEnv = NodeEnv.development;

  @Transform(({ value }) => Number(value))
  @IsInt()
  @IsOptional()
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  REDIS_URL!: string;

  @IsString()
  @MinLength(32, { message: 'JWT_SECRET deve ter pelo menos 32 caracteres (DAT §7).' })
  JWT_SECRET!: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN = '1d';

  // Autenticação mockada para desenvolvimento (DAT §7.2). Quando ligada, o
  // JwtAuthGuard injeta um usuário admin sem exigir token. Ignorada em produção;
  // desligável com AUTH_MOCK=false.
  @IsString()
  @IsOptional()
  AUTH_MOCK?: string;

  @IsEnum(StorageDriver)
  @IsOptional()
  STORAGE_DRIVER: StorageDriver = StorageDriver.local;

  @IsString()
  @IsOptional()
  STORAGE_LOCAL_DIR = './storage';

  @IsString()
  @IsOptional()
  PUBLIC_BASE_URL = 'http://localhost:3000';

  // Obrigatórios apenas quando o driver é s3.
  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === StorageDriver.s3)
  @IsString()
  @IsNotEmpty()
  S3_BUCKET?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === StorageDriver.s3)
  @IsString()
  @IsNotEmpty()
  S3_REGION?: string;

  @IsString()
  @IsOptional()
  S3_ENDPOINT?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === StorageDriver.s3)
  @IsString()
  @IsNotEmpty()
  S3_ACCESS_KEY_ID?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === StorageDriver.s3)
  @IsString()
  @IsNotEmpty()
  S3_SECRET_ACCESS_KEY?: string;

  @IsString()
  @IsOptional()
  S3_FORCE_PATH_STYLE = 'true';

  // Credenciais do admin semeado (RF001) — usadas só pelo seed.
  @IsString()
  @IsOptional()
  ADMIN_EMAIL = 'admin@personalsound.app';

  @IsString()
  @IsOptional()
  ADMIN_PASSWORD = 'admin123-mudar';

  @IsString()
  @IsOptional()
  ADMIN_NOME = 'Administrador';
}

export function validateEnv(config: Record<string, unknown>): EnvVars {
  const validated = plainToInstance(EnvVars, config, { enableImplicitConversion: false });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    const detalhes = errors
      .map((e) => Object.values(e.constraints ?? {}).join('; '))
      .filter(Boolean)
      .join('\n  - ');
    throw new Error(`Configuração de ambiente inválida:\n  - ${detalhes}`);
  }
  return validated;
}
