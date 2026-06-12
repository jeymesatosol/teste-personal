import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class ConfirmarLoteDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(500)
  @IsUUID('all', { each: true })
  musicaIds!: string[];

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  tomEmocional!: string;

  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}

export class AplicarTagsLoteDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(500)
  @IsUUID('all', { each: true })
  musicaIds!: string[];

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  tags!: string[];

  @IsIn(['adicionar', 'substituir'])
  @IsOptional()
  modo?: 'adicionar' | 'substituir';
}
