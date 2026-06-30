import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ClientesService } from '../../application/clientes/clientes.service';
import { STORAGE_PORT, type StoragePort } from '../../application/ports/storage.port';
import { AtualizarClienteDto } from './dto/atualizar-cliente.dto';
import { CriarClienteDto } from './dto/criar-cliente.dto';

const LOGO_MAX_BYTES = 5 * 1024 * 1024;

@ApiTags('clientes')
@ApiBearerAuth()
@Controller('api/clientes')
export class ClientesController {
  constructor(
    private readonly clientes: ClientesService,
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
  ) {}

  @Post()
  criar(@Body() dto: CriarClienteDto) {
    return this.clientes.criar(dto);
  }

  @Get()
  listar(@Query('ativo', new ParseBoolPipe({ optional: true })) ativo?: boolean, @Query('segmento') segmento?: string) {
    return this.clientes.listar({ ativo, segmento });
  }

  @Get(':id')
  obter(@Param('id', ParseUUIDPipe) id: string) {
    return this.clientes.obter(id);
  }

  @Patch(':id')
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarClienteDto) {
    return this.clientes.atualizar(id, dto);
  }

  @Patch(':id/inativar')
  inativar(@Param('id', ParseUUIDPipe) id: string) {
    return this.clientes.inativar(id);
  }

  /** Upload do logo do cliente (RF004). Armazenado no object storage. */
  @Post(':id/logo')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: LOGO_MAX_BYTES } }))
  async enviarLogo(@Param('id', ParseUUIDPipe) id: string, @UploadedFile() arquivo?: Express.Multer.File) {
    if (!arquivo) {
      throw new BadRequestException('Envie a imagem no campo "arquivo".');
    }
    if (!arquivo.mimetype.startsWith('image/')) {
      throw new BadRequestException('O logo deve ser uma imagem.');
    }
    const ext = extname(arquivo.originalname) || '.png';
    const chave = `clientes/${id}/logo-${randomUUID()}${ext}`;
    await this.storage.salvar({ chave, conteudo: arquivo.buffer, contentType: arquivo.mimetype });
    const cliente = await this.clientes.definirLogo(id, chave);
    const logoUrl = await this.storage.urlAssinada(chave);
    return { id: cliente.id, logoChave: chave, logoUrl };
  }
}
