import {
  BadRequestException,
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { RegistrarUploadUseCase } from '../../application/uploads/registrar-upload.use-case';
import { ReprocessarMusicaUseCase } from '../../application/uploads/reprocessar-musica.use-case';
import { UsuarioAtual } from '../auth/current-user.decorator';
import type { UsuarioAutenticado } from '../auth/jwt-payload';
import { CriarUploadDto } from './dto/criar-upload.dto';

const MAX_FILE_BYTES = 100 * 1024 * 1024; // áudio pode ser grande (wav/flac)

@ApiTags('uploads')
@ApiBearerAuth()
@Controller('api/uploads')
export class UploadsController {
  constructor(
    private readonly registrar: RegistrarUploadUseCase,
    private readonly reprocessar: ReprocessarMusicaUseCase,
  ) {}

  /** Recebe um arquivo de áudio e inicia o pipeline assíncrono (RF005/RF006). */
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: MAX_FILE_BYTES } }))
  criar(
    @Body() dto: CriarUploadDto,
    @UsuarioAtual() usuario: UsuarioAutenticado,
    @UploadedFile() arquivo?: Express.Multer.File,
  ) {
    if (!arquivo) {
      throw new BadRequestException('Envie o arquivo de áudio no campo "arquivo".');
    }
    return this.registrar.executar(
      {
        nomeOriginal: arquivo.originalname,
        mimetype: arquivo.mimetype,
        tamanhoBytes: arquivo.size,
        conteudo: arquivo.buffer,
      },
      { titulo: dto.titulo, artista: dto.artista },
      usuario.id,
    );
  }

  /** Reenfileira uma faixa que falhou (RF007/UC012). */
  @Post(':id/reprocessar')
  reprocessarFaixa(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.reprocessar.executar(id, usuario.id);
  }
}
