import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Metadados opcionais do upload (RF005). Título cai para o nome do arquivo. */
export class CriarUploadDto {
  @IsString()
  @IsOptional()
  @MaxLength(300)
  titulo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(300)
  artista?: string;
}
