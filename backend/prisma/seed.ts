import path from 'node:path';
import * as argon2 from 'argon2';
import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/infrastructure/prisma/generated/client';

// Carrega segredos da raiz do monorepo e, se houver, do backend (DAT §9.3).
loadEnv({ path: path.resolve(__dirname, '..', '..', '.env') });
loadEnv({ path: path.resolve(__dirname, '..', '.env'), override: true });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@personalsound.app').toLowerCase();
  const senha = process.env.ADMIN_PASSWORD ?? 'admin123-mudar';
  const nome = process.env.ADMIN_NOME ?? 'Administrador';

  // Nunca semear o admin com a senha default em produção (DAT §7).
  if (process.env.NODE_ENV === 'production' && (!process.env.ADMIN_PASSWORD || senha === 'admin123-mudar')) {
    throw new Error('Defina ADMIN_PASSWORD (forte) para semear o admin em produção.');
  }

  const senhaHash = await argon2.hash(senha, { type: argon2.argon2id });

  const admin = await prisma.usuario.upsert({
    where: { email },
    update: {},
    create: { email, nome, senhaHash, papel: 'admin', ativo: true },
  });

  console.log(`Usuário admin garantido (RF001): ${admin.email}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error('Falha no seed:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
