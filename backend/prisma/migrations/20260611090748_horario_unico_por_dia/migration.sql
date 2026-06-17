-- Garante uma única janela de funcionamento por (cliente, dia da semana) — RF032/RN012.
CREATE UNIQUE INDEX "HorarioFuncionamento_clienteId_diaSemana_key"
  ON "HorarioFuncionamento"("clienteId", "diaSemana");
