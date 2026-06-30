import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { HorarioDto } from './horario.dto';
import { PerfilMusicalDto } from './perfil-musical.dto';

/** Edição de cliente (RF002). Campos ausentes não são alterados. */
export class AtualizarClienteDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  nomeFantasia?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  segmento?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  telefone?: string;

  @IsString()
  @IsOptional()
  observacoes?: string;

  @IsBoolean()
  @IsOptional()
  ativo?: boolean;

  @ValidateNested()
  @Type(() => PerfilMusicalDto)
  @IsOptional()
  perfilMusical?: PerfilMusicalDto;

  /** Quando presente, substitui todos os horários do cliente. */
  @IsArray()
  @ArrayMaxSize(21)
  @ValidateNested({ each: true })
  @Type(() => HorarioDto)
  @IsOptional()
  horarios?: HorarioDto[];
}
