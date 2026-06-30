import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { HorarioDto } from './horario.dto';
import { PerfilMusicalDto } from './perfil-musical.dto';

/** Cadastro de cliente + briefing + horários em transação única (DAT §5.3). */
export class CriarClienteDto {
  @IsString()
  @IsNotEmpty()
  nomeFantasia!: string;

  @IsString()
  @IsNotEmpty()
  segmento!: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  telefone?: string;

  @IsString()
  @IsOptional()
  observacoes?: string;

  @ValidateNested()
  @Type(() => PerfilMusicalDto)
  perfilMusical!: PerfilMusicalDto;

  @IsArray()
  @ArrayMaxSize(21)
  @ValidateNested({ each: true })
  @Type(() => HorarioDto)
  @IsOptional()
  horarios?: HorarioDto[];
}
