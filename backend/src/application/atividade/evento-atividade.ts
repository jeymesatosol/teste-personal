/** Tipos de evento auditável (DAT §10.1, RNF005/RNF012). */
export enum EventoAtividade {
  LoginSucesso = 'login.sucesso',
  LoginFalha = 'login.falha',
  UploadRecebido = 'upload.recebido',
  ProcessamentoConcluido = 'processamento.concluido',
  ProcessamentoErro = 'processamento.erro',
  MusicaConfirmada = 'musica.confirmada',
  MusicaReprocessada = 'musica.reprocessada',
  PlaylistPublicada = 'playlist.publicada',
  ProgramacaoGerada = 'programacao.gerada',
  ProgramacaoPublicada = 'programacao.publicada',
  PlayerMudanca = 'player.mudanca',
}
