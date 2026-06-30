import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CriarPlaylistDto {
  @IsUUID()
  clienteId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  nome!: string;

  @IsIn(['regular', 'extra'])
  @IsOptional()
  tipo?: 'regular' | 'extra';

  @IsString()
  @MaxLength(1000)
  @IsOptional()
  observacoes?: string;
}

export class AtualizarPlaylistDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  @IsOptional()
  nome?: string;

  @IsString()
  @MaxLength(1000)
  @IsOptional()
  observacoes?: string;
}

export class DefinirItensDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(1000)
  @IsUUID('all', { each: true })
  musicaIds!: string[];

  @IsBoolean()
  @IsOptional()
  ordenarHarmonico?: boolean;
}
