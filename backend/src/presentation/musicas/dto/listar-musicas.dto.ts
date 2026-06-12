import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { StatusMusica } from '../../../infrastructure/prisma/generated/enums';

const STATUS = Object.values(StatusMusica);

export class ListarMusicasDto {
  @IsString()
  @IsOptional()
  q?: string;

  @IsIn(STATUS)
  @IsOptional()
  status?: (typeof STATUS)[number];

  @IsString()
  @IsOptional()
  tag?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number;
}
