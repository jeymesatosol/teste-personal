import { Max, Min } from 'class-validator';

/** Janela de funcionamento (RF032/RN012). minutos desde 00:00. */
export class HorarioDto {
  @Min(0)
  @Max(6)
  diaSemana!: number; // 0=domingo..6=sábado

  @Min(0)
  @Max(1439)
  abreMin!: number;

  @Min(1)
  @Max(1440)
  fechaMin!: number;
}
