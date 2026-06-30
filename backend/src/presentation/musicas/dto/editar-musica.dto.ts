import { ArrayMaxSize, IsArray, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class EditarMusicaDto {
  @IsString()
  @MaxLength(300)
  @IsOptional()
  titulo?: string;

  @IsString()
  @MaxLength(300)
  @IsOptional()
  artista?: string | null;

  @IsString()
  @MaxLength(80)
  @IsOptional()
  tomEmocional?: string;

  @IsNumber()
  @Min(0)
  @Max(400)
  @IsOptional()
  bpm?: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  energy?: number;

  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
