import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

/** Indicadores operacionais do dashboard (RF024). */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async resumo() {
    const [clientesAtivos, totalMusicas, confirmadas, emProcessamento, comErro, radiosTocando] =
      await this.prisma.$transaction([
        this.prisma.cliente.count({ where: { ativo: true } }),
        this.prisma.musica.count({ where: { status: { not: 'archived' } } }),
        this.prisma.musica.count({ where: { status: 'confirmed' } }),
        this.prisma.musica.count({ where: { status: { in: ['uploaded', 'queued', 'processing'] } } }),
        this.prisma.musica.count({ where: { status: 'failed' } }),
        this.prisma.execucao.count({ where: { estado: 'tocando' } }),
      ]);

    return {
      clientesAtivos,
      catalogo: { total: totalMusicas, confirmadas, emProcessamento, comErro },
      radiosTocando,
    };
  }
}
