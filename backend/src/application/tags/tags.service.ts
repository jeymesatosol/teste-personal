import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

/** Tags reutilizáveis, normalizadas em minúsculo (RN004 — sem pastas). */
@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizar(nome: string): string {
    return nome.trim().toLowerCase();
  }

  listar() {
    return this.prisma.tag.findMany({ orderBy: { nome: 'asc' } });
  }

  /** Garante a existência das tags informadas e devolve seus ids. */
  async resolverIds(nomes: string[]): Promise<string[]> {
    const unicos = [...new Set(nomes.map((n) => this.normalizar(n)).filter(Boolean))];
    const ids: string[] = [];
    for (const nome of unicos) {
      const tag = await this.prisma.tag.upsert({
        where: { nome },
        create: { nome },
        update: {},
        select: { id: true },
      });
      ids.push(tag.id);
    }
    return ids;
  }
}
