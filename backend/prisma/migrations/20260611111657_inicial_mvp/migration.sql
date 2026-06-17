-- CreateEnum
CREATE TYPE "PapelUsuario" AS ENUM ('admin', 'operador');

-- CreateEnum
CREATE TYPE "StatusMusica" AS ENUM ('uploaded', 'queued', 'processing', 'failed', 'processed', 'confirmed', 'archived');

-- CreateEnum
CREATE TYPE "StatusUpload" AS ENUM ('queued', 'processing', 'processed', 'failed');

-- CreateEnum
CREATE TYPE "StatusPlaylist" AS ENUM ('rascunho', 'gerada', 'publicada', 'arquivada');

-- CreateEnum
CREATE TYPE "TipoPlaylist" AS ENUM ('regular', 'extra');

-- CreateEnum
CREATE TYPE "StatusProgramacao" AS ENUM ('rascunho', 'gerada', 'publicada', 'arquivada');

-- CreateEnum
CREATE TYPE "EstadoPlayer" AS ENUM ('tocando', 'pausado', 'parado');

-- CreateEnum
CREATE TYPE "StatusPlano" AS ENUM ('trial', 'ativo', 'inadimplente', 'cancelado');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" "PapelUsuario" NOT NULL DEFAULT 'operador',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" TEXT NOT NULL,
    "nomeFantasia" TEXT NOT NULL,
    "segmento" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "logoChave" TEXT,
    "observacoes" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PerfilMusical" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "descricaoBriefing" TEXT NOT NULL,
    "estilo" TEXT,
    "contextoUso" TEXT,
    "restricoes" TEXT,
    "notasStorytelling" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerfilMusical_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HorarioFuncionamento" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "diaSemana" INTEGER NOT NULL,
    "abreMin" INTEGER NOT NULL,
    "fechaMin" INTEGER NOT NULL,

    CONSTRAINT "HorarioFuncionamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plano" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "status" "StatusPlano" NOT NULL DEFAULT 'trial',
    "valorCentavos" INTEGER NOT NULL DEFAULT 0,
    "proximaCobranca" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plano_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Musica" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "artista" TEXT,
    "formatoOriginal" TEXT NOT NULL,
    "chaveArquivoOriginal" TEXT NOT NULL,
    "chaveArquivoStream" TEXT,
    "status" "StatusMusica" NOT NULL DEFAULT 'uploaded',
    "tomEmocional" TEXT,
    "durationSec" DOUBLE PRECISION,
    "bpm" DOUBLE PRECISION,
    "keyNote" TEXT,
    "scale" TEXT,
    "keyLabel" TEXT,
    "keyStrength" DOUBLE PRECISION,
    "camelot" TEXT,
    "energy" DOUBLE PRECISION,
    "lufs" DOUBLE PRECISION,
    "erroMensagem" TEXT,
    "confirmadaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Musica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MusicaTag" (
    "musicaId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "MusicaTag_pkey" PRIMARY KEY ("musicaId","tagId")
);

-- CreateTable
CREATE TABLE "UploadProcess" (
    "id" TEXT NOT NULL,
    "musicaId" TEXT NOT NULL,
    "usuarioId" TEXT,
    "nomeArquivo" TEXT NOT NULL,
    "tamanhoBytes" INTEGER NOT NULL,
    "status" "StatusUpload" NOT NULL DEFAULT 'queued',
    "tentativas" INTEGER NOT NULL DEFAULT 0,
    "ultimoErro" TEXT,
    "jobId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UploadProcess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Playlist" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "TipoPlaylist" NOT NULL DEFAULT 'regular',
    "status" "StatusPlaylist" NOT NULL DEFAULT 'rascunho',
    "versao" INTEGER NOT NULL DEFAULT 1,
    "observacoes" TEXT,
    "publicadaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Playlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlaylistItem" (
    "id" TEXT NOT NULL,
    "playlistId" TEXT NOT NULL,
    "musicaId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "PlaylistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramacaoSemanal" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "semana" DATE NOT NULL,
    "versaoAtivaId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgramacaoSemanal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramacaoVersao" (
    "id" TEXT NOT NULL,
    "programacaoId" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "status" "StatusProgramacao" NOT NULL DEFAULT 'gerada',
    "geradaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publicadaEm" TIMESTAMP(3),

    CONSTRAINT "ProgramacaoVersao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiaProgramado" (
    "id" TEXT NOT NULL,
    "versaoId" TEXT NOT NULL,
    "diaSemana" INTEGER NOT NULL,

    CONSTRAINT "DiaProgramado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JanelaHoraria" (
    "id" TEXT NOT NULL,
    "diaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "inicioMin" INTEGER NOT NULL,
    "fimMin" INTEGER NOT NULL,

    CONSTRAINT "JanelaHoraria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SlotMusica" (
    "id" TEXT NOT NULL,
    "janelaId" TEXT NOT NULL,
    "musicaId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "SlotMusica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Execucao" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "musicaAtualId" TEXT,
    "versaoProgramacaoId" TEXT,
    "playlistExtraId" TEXT,
    "estado" "EstadoPlayer" NOT NULL DEFAULT 'parado',
    "mutado" BOOLEAN NOT NULL DEFAULT false,
    "posicaoSeg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "iniciadoEm" TIMESTAMP(3),
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Execucao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogAtividade" (
    "id" TEXT NOT NULL,
    "tipoEvento" TEXT NOT NULL,
    "usuarioId" TEXT,
    "clienteId" TEXT,
    "musicaId" TEXT,
    "payload" JSONB,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogAtividade_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Cliente_ativo_idx" ON "Cliente"("ativo");

-- CreateIndex
CREATE UNIQUE INDEX "PerfilMusical_clienteId_key" ON "PerfilMusical"("clienteId");

-- CreateIndex
CREATE INDEX "HorarioFuncionamento_clienteId_idx" ON "HorarioFuncionamento"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "Plano_clienteId_key" ON "Plano"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "Musica_chaveArquivoOriginal_key" ON "Musica"("chaveArquivoOriginal");

-- CreateIndex
CREATE INDEX "Musica_status_idx" ON "Musica"("status");

-- CreateIndex
CREATE INDEX "Musica_titulo_idx" ON "Musica"("titulo");

-- CreateIndex
CREATE INDEX "Musica_artista_idx" ON "Musica"("artista");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_nome_key" ON "Tag"("nome");

-- CreateIndex
CREATE INDEX "MusicaTag_tagId_idx" ON "MusicaTag"("tagId");

-- CreateIndex
CREATE UNIQUE INDEX "UploadProcess_musicaId_key" ON "UploadProcess"("musicaId");

-- CreateIndex
CREATE INDEX "UploadProcess_status_idx" ON "UploadProcess"("status");

-- CreateIndex
CREATE INDEX "Playlist_clienteId_status_idx" ON "Playlist"("clienteId", "status");

-- CreateIndex
CREATE INDEX "PlaylistItem_musicaId_idx" ON "PlaylistItem"("musicaId");

-- CreateIndex
CREATE UNIQUE INDEX "PlaylistItem_playlistId_ordem_key" ON "PlaylistItem"("playlistId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramacaoSemanal_versaoAtivaId_key" ON "ProgramacaoSemanal"("versaoAtivaId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramacaoSemanal_clienteId_semana_key" ON "ProgramacaoSemanal"("clienteId", "semana");

-- CreateIndex
CREATE INDEX "ProgramacaoVersao_status_idx" ON "ProgramacaoVersao"("status");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramacaoVersao_programacaoId_numero_key" ON "ProgramacaoVersao"("programacaoId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "DiaProgramado_versaoId_diaSemana_key" ON "DiaProgramado"("versaoId", "diaSemana");

-- CreateIndex
CREATE INDEX "JanelaHoraria_diaId_idx" ON "JanelaHoraria"("diaId");

-- CreateIndex
CREATE INDEX "SlotMusica_musicaId_idx" ON "SlotMusica"("musicaId");

-- CreateIndex
CREATE UNIQUE INDEX "SlotMusica_janelaId_ordem_key" ON "SlotMusica"("janelaId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "Execucao_clienteId_key" ON "Execucao"("clienteId");

-- CreateIndex
CREATE INDEX "Execucao_clienteId_idx" ON "Execucao"("clienteId");

-- CreateIndex
CREATE INDEX "LogAtividade_tipoEvento_criadoEm_idx" ON "LogAtividade"("tipoEvento", "criadoEm");

-- CreateIndex
CREATE INDEX "LogAtividade_clienteId_criadoEm_idx" ON "LogAtividade"("clienteId", "criadoEm");

-- AddForeignKey
ALTER TABLE "PerfilMusical" ADD CONSTRAINT "PerfilMusical_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorarioFuncionamento" ADD CONSTRAINT "HorarioFuncionamento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plano" ADD CONSTRAINT "Plano_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MusicaTag" ADD CONSTRAINT "MusicaTag_musicaId_fkey" FOREIGN KEY ("musicaId") REFERENCES "Musica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MusicaTag" ADD CONSTRAINT "MusicaTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadProcess" ADD CONSTRAINT "UploadProcess_musicaId_fkey" FOREIGN KEY ("musicaId") REFERENCES "Musica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadProcess" ADD CONSTRAINT "UploadProcess_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Playlist" ADD CONSTRAINT "Playlist_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaylistItem" ADD CONSTRAINT "PlaylistItem_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "Playlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaylistItem" ADD CONSTRAINT "PlaylistItem_musicaId_fkey" FOREIGN KEY ("musicaId") REFERENCES "Musica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramacaoSemanal" ADD CONSTRAINT "ProgramacaoSemanal_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramacaoSemanal" ADD CONSTRAINT "ProgramacaoSemanal_versaoAtivaId_fkey" FOREIGN KEY ("versaoAtivaId") REFERENCES "ProgramacaoVersao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramacaoVersao" ADD CONSTRAINT "ProgramacaoVersao_programacaoId_fkey" FOREIGN KEY ("programacaoId") REFERENCES "ProgramacaoSemanal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiaProgramado" ADD CONSTRAINT "DiaProgramado_versaoId_fkey" FOREIGN KEY ("versaoId") REFERENCES "ProgramacaoVersao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JanelaHoraria" ADD CONSTRAINT "JanelaHoraria_diaId_fkey" FOREIGN KEY ("diaId") REFERENCES "DiaProgramado"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlotMusica" ADD CONSTRAINT "SlotMusica_janelaId_fkey" FOREIGN KEY ("janelaId") REFERENCES "JanelaHoraria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlotMusica" ADD CONSTRAINT "SlotMusica_musicaId_fkey" FOREIGN KEY ("musicaId") REFERENCES "Musica"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Execucao" ADD CONSTRAINT "Execucao_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Execucao" ADD CONSTRAINT "Execucao_musicaAtualId_fkey" FOREIGN KEY ("musicaAtualId") REFERENCES "Musica"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Execucao" ADD CONSTRAINT "Execucao_versaoProgramacaoId_fkey" FOREIGN KEY ("versaoProgramacaoId") REFERENCES "ProgramacaoVersao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogAtividade" ADD CONSTRAINT "LogAtividade_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogAtividade" ADD CONSTRAINT "LogAtividade_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogAtividade" ADD CONSTRAINT "LogAtividade_musicaId_fkey" FOREIGN KEY ("musicaId") REFERENCES "Musica"("id") ON DELETE SET NULL ON UPDATE CASCADE;
