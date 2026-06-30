import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { CriarClienteDto } from '../../presentation/clientes/dto/criar-cliente.dto';
import type { AtualizarClienteDto } from '../../presentation/clientes/dto/atualizar-cliente.dto';

const INCLUDE_CLIENTE = {
  perfilMusical: true,
  horarios: { orderBy: { diaSemana: 'asc' } },
  plano: true,
} as const;

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Cadastro de cliente + briefing + horários em uma transação (DAT §5.3). */
  criar(dto: CriarClienteDto) {
    return this.prisma.cliente.create({
      data: {
        nomeFantasia: dto.nomeFantasia,
        segmento: dto.segmento,
        email: dto.email,
        telefone: dto.telefone,
        observacoes: dto.observacoes,
        perfilMusical: { create: { ...dto.perfilMusical } },
        horarios: dto.horarios?.length ? { createMany: { data: dto.horarios } } : undefined,
      },
      include: INCLUDE_CLIENTE,
    });
  }

  listar(filtro: { ativo?: boolean; segmento?: string }) {
    return this.prisma.cliente.findMany({
      where: { ativo: filtro.ativo, segmento: filtro.segmento },
      include: INCLUDE_CLIENTE,
      orderBy: { nomeFantasia: 'asc' },
    });
  }

  async obter(id: string) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id }, include: INCLUDE_CLIENTE });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }
    return cliente;
  }

  /** Atualiza dados; substitui perfil/horários quando enviados (transação). */
  async atualizar(id: string, dto: AtualizarClienteDto) {
    await this.obter(id);
    return this.prisma.$transaction(async (tx) => {
      await tx.cliente.update({
        where: { id },
        data: {
          nomeFantasia: dto.nomeFantasia,
          segmento: dto.segmento,
          email: dto.email,
          telefone: dto.telefone,
          observacoes: dto.observacoes,
          ativo: dto.ativo,
        },
      });

      if (dto.perfilMusical) {
        await tx.perfilMusical.upsert({
          where: { clienteId: id },
          create: { clienteId: id, ...dto.perfilMusical },
          update: { ...dto.perfilMusical },
        });
      }

      if (dto.horarios) {
        await tx.horarioFuncionamento.deleteMany({ where: { clienteId: id } });
        if (dto.horarios.length) {
          await tx.horarioFuncionamento.createMany({
            data: dto.horarios.map((h) => ({ ...h, clienteId: id })),
          });
        }
      }

      return tx.cliente.findUniqueOrThrow({ where: { id }, include: INCLUDE_CLIENTE });
    });
  }

  /** Inativa o cliente (preserva histórico — não remove fisicamente). */
  async inativar(id: string) {
    await this.obter(id);
    return this.prisma.cliente.update({ where: { id }, data: { ativo: false } });
  }

  async definirLogo(id: string, chave: string) {
    await this.obter(id);
    return this.prisma.cliente.update({ where: { id }, data: { logoChave: chave } });
  }
}
