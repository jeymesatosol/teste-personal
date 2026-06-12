import { ArrayMaxSize, IsArray, IsInt, IsOptional, IsUUID, Matches } from 'class-validator';

const SEMANA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export class GerarSemanaDto {
  @Matches(SEMANA_REGEX, { message: 'semana deve estar no formato YYYY-MM-DD.' })
  semana!: string;

  @IsInt()
  @IsOptional()
  seed?: number;
}

export class RegenerarJanelaDto {
  @IsInt()
  @IsOptional()
  seed?: number;
}

export class DefinirSlotsDto {
  @IsArray()
  @ArrayMaxSize(1000)
  @IsUUID('all', { each: true })
  musicaIds!: string[];
}
