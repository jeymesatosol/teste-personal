import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

/** Briefing musical do cliente (RF003). Descrição é obrigatória. */
export class PerfilMusicalDto {
  @IsString()
  @IsNotEmpty()
  descricaoBriefing!: string;

  @IsString()
  @IsOptional()
  estilo?: string;

  @IsString()
  @IsOptional()
  contextoUso?: string;

  @IsString()
  @IsOptional()
  restricoes?: string;

  @IsString()
  @IsOptional()
  notasStorytelling?: string;
}
