import { ArrayMaxSize, IsArray, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class ConfirmarMusicaDto {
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
