import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Carrega o .env da raiz do monorepo (fonte única de segredos — DAT §9.3) e,
// se existir, um .env local do backend (sobrescreve). process.env tem prioridade.
loadEnv({ path: path.resolve(__dirname, '..', '.env') });
loadEnv({ path: path.resolve(__dirname, '.env'), override: true });

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    // Fallback garante que `prisma generate` não falha durante o build Docker
    // quando DATABASE_URL ainda não está disponível (runtime via compose).
    url: process.env.DATABASE_URL ?? 'postgresql://localhost:5432/dev_placeholder',
  },
});
